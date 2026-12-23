import os
from pathlib import Path

from flask import Flask, jsonify
from flask_cors import CORS
from sqlalchemy import inspect as sqlalchemy_inspect, text
from werkzeug.exceptions import RequestEntityTooLarge

from .extensions import db
from .routes.auth import auth_bp
from .routes.assessments import assessments_bp
from .routes.health import health_bp
from .routes.question_generation import question_generation_bp
from .routes.submissions import submissions_bp
from .models import User


BACKEND_ROOT = Path(__file__).resolve().parent.parent


def create_app(test_config=None):
    app = Flask(__name__)
    database_path = BACKEND_ROOT / "assessments.db"
    upload_folder = BACKEND_ROOT / "uploads"
    app.config.from_mapping(
        SQLALCHEMY_DATABASE_URI=os.getenv("DATABASE_URL", f"sqlite:///{database_path.as_posix()}"),
        SQLALCHEMY_TRACK_MODIFICATIONS=False,
        SECRET_KEY=os.getenv("SECRET_KEY") or os.urandom(32),
        SESSION_COOKIE_HTTPONLY=True,
        SESSION_COOKIE_SAMESITE="Lax",
        SESSION_COOKIE_SECURE=os.getenv("SESSION_COOKIE_SECURE", "").lower() in {"1", "true", "yes"},
        MAX_CONTENT_LENGTH=20 * 1024 * 1024,
        UPLOAD_FOLDER=str(upload_folder),
    )
    if test_config:
        app.config.update(test_config)
    Path(app.config["UPLOAD_FOLDER"]).mkdir(parents=True, exist_ok=True)
    db.init_app(app)

    origins = os.getenv("FRONTEND_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
    CORS(app, supports_credentials=True, resources={r"/api/*": {"origins": [origin.strip() for origin in origins]}})
    app.register_blueprint(health_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(assessments_bp)
    app.register_blueprint(question_generation_bp)
    app.register_blueprint(submissions_bp)

    @app.errorhandler(RequestEntityTooLarge)
    def too_large(_error):
        return jsonify({"error": "Uploaded files must be 20 MB or smaller."}), 413

    @app.cli.command("init-db")
    def init_db_command():
        db.create_all()
        print("Assessment database tables are ready.")

    with app.app_context():
        if app.config["SQLALCHEMY_DATABASE_URI"].startswith("sqlite:"):
            db.metadata.create_all(bind=db.engine, tables=[User.__table__])
            existing_tables = set(sqlalchemy_inspect(db.engine).get_table_names())
            if "assessment" in existing_tables:
                assessment_columns = {column["name"] for column in sqlalchemy_inspect(db.engine).get_columns("assessment")}
                if "owner_id" not in assessment_columns:
                    db.session.execute(text("ALTER TABLE assessment ADD COLUMN owner_id INTEGER REFERENCES user (id)"))
                if "is_active" not in assessment_columns:
                    db.session.execute(text("ALTER TABLE assessment ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT 1"))
            if "submission" in existing_tables:
                submission_columns = {column["name"] for column in sqlalchemy_inspect(db.engine).get_columns("submission")}
                if "score_mode" not in submission_columns:
                    db.session.execute(text("ALTER TABLE submission ADD COLUMN score_mode VARCHAR(20) NOT NULL DEFAULT 'questions'"))
            db.session.commit()
        db.create_all()

    return app


try:
    from dotenv import load_dotenv

    load_dotenv(BACKEND_ROOT / ".env")
except ImportError:
    pass
