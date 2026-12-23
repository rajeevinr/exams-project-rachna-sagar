from functools import wraps

from flask import Blueprint, jsonify, request, session
from sqlalchemy import func, select, update
from sqlalchemy.exc import IntegrityError
from werkzeug.security import check_password_hash, generate_password_hash

from ..extensions import db
from ..models import Assessment, User
from .common import error_response


auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


def user_to_dict(user):
    return {"id": user.id, "name": user.name, "email": user.email}


def login_required(view):
    @wraps(view)
    def wrapped(*args, **kwargs):
        user_id = session.get("user_id")
        if not isinstance(user_id, int) or db.session.get(User, user_id) is None:
            session.clear()
            return error_response("Please log in to continue.", 401)
        return view(*args, **kwargs)

    return wrapped


@auth_bp.get("/me")
def current_user():
    user_id = session.get("user_id")
    user = db.session.get(User, user_id) if isinstance(user_id, int) else None
    if user is None:
        session.clear()
    return jsonify({"user": user_to_dict(user) if user else None})


@auth_bp.post("/register")
def register():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return error_response("Send account details as a JSON object.", 400)
    name = data.get("name")
    email = data.get("email")
    password = data.get("password")
    if not isinstance(name, str) or not name.strip() or len(name.strip()) > 120:
        return error_response("Name must be between 1 and 120 characters.", 400)
    if not isinstance(email, str) or not email.strip() or len(email.strip()) > 254 or "@" not in email:
        return error_response("Enter a valid email address.", 400)
    if not isinstance(password, str) or not 8 <= len(password) <= 128:
        return error_response("Password must be between 8 and 128 characters.", 400)

    normalized_email = email.strip().lower()
    if db.session.scalar(select(User.id).where(User.email == normalized_email)) is not None:
        return error_response("An account with that email already exists.", 409)

    user = User(name=name.strip(), email=normalized_email, password_hash=generate_password_hash(password))
    db.session.add(user)
    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return error_response("An account with that email already exists.", 409)
    if db.session.scalar(select(func.count(User.id))) == 1:
        db.session.execute(update(Assessment).where(Assessment.owner_id.is_(None)).values(owner_id=user.id))
        db.session.commit()
    session.clear()
    session["user_id"] = user.id
    return jsonify({"user": user_to_dict(user)}), 201


@auth_bp.post("/login")
def login():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return error_response("Send login details as a JSON object.", 400)
    email = data.get("email")
    password = data.get("password")
    if not isinstance(email, str) or not isinstance(password, str):
        return error_response("Email and password are required.", 400)
    user = db.session.scalar(select(User).where(User.email == email.strip().lower()))
    if user is None or not check_password_hash(user.password_hash, password):
        return error_response("Email or password is incorrect.", 401)
    session.clear()
    session["user_id"] = user.id
    return jsonify({"user": user_to_dict(user)})


@auth_bp.post("/logout")
def logout():
    session.clear()
    return jsonify({"message": "Logged out."})
