import os

from assessment_api import create_app
from assessment_api.extensions import db
from assessment_api.models import Assessment, Question, Submission


app = create_app()


if __name__ == "__main__":
    app.run(
        host=os.getenv("FLASK_HOST", "127.0.0.1"),
        port=int(os.getenv("FLASK_PORT", "5000")),
        debug=os.getenv("FLASK_DEBUG") == "1",
    )
