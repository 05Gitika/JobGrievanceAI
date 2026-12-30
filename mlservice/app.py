
from flask import Flask, request, jsonify
import joblib
from pathlib import Path

from preprocess import preprocess_text
from priority import determine_priority
from sentiment import analyze_sentiment
from gemini_service import analyze_grievance

app = Flask(__name__)

# Load trained model
BASE_DIR = Path(__file__).parent
MODEL_PATH = BASE_DIR / "models" / "logistic_regression.pkl"

model = joblib.load(MODEL_PATH)


@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "JobGrievanceAI ML Service is running!"
    })


@app.route("/predict", methods=["POST"])
def predict():

    # 1. Get complaint from request
    data = request.get_json(silent=True) or {}

    complaint = data.get("complaint", "")

    # 2. Validate input
    if not isinstance(complaint, str) or not complaint.strip():
        return jsonify({
            "error": "Please provide a valid complaint."
        }), 400

    # 3. Preprocess complaint
    cleaned_complaint = preprocess_text(complaint)

    # 4. Predict category
    prediction = model.predict([cleaned_complaint])[0]

    # 5. Calculate probabilities
    probabilities = model.predict_proba([cleaned_complaint])[0]

    confidence = max(probabilities) * 100

    # 6. Determine priority
    priority = determine_priority(complaint)

    # 7. Analyze sentiment
    sentiment = analyze_sentiment(complaint)

    # 8. Prepare ML results for Gemini
    ml_result = {
        "category": prediction,
        "confidence": round(float(confidence), 2),
        "priority": priority,
        "sentiment": sentiment
    }

    # 9. Generate Gemini analysis
    gemini_analysis = None

    try:
        gemini_analysis = analyze_grievance(
            complaint,
            ml_result
        )

    except Exception:
        app.logger.exception("Gemini analysis failed.")

    # 10. Return complete analysis
    return jsonify({
        "complaint": complaint,
        "predicted_category": prediction,
        "confidence": round(float(confidence), 2),
        "priority": priority,
        "sentiment": sentiment,
        "gemini_analysis": gemini_analysis,
        "gemini_status": (
            "success" if gemini_analysis else "unavailable"
        )
    })


if __name__ == "__main__":
    app.run(debug=True, port=5001)
