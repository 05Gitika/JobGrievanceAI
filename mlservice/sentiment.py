
from nltk.sentiment.vader import SentimentIntensityAnalyzer

# Initialize the VADER analyzer
analyzer = SentimentIntensityAnalyzer()


def analyze_sentiment(text):
    # Calculate sentiment scores
    scores = analyzer.polarity_scores(text)

    # Extract compound score
    compound = scores["compound"]

    # Classify sentiment using VADER thresholds
    if compound >= 0.05:
        sentiment = "Positive"
    elif compound <= -0.05:
        sentiment = "Negative"
    else:
        sentiment = "Neutral"

    return {
        "sentiment": sentiment,
        "positive_score": round(scores["pos"], 3),
        "negative_score": round(scores["neg"], 3),
        "neutral_score": round(scores["neu"], 3),
        "compound_score": round(compound, 3)
    }


if __name__ == "__main__":
    test_complaints = [
        "I am very happy with the support from my manager.",
        "My manager constantly insults me. I am extremely frustrated.",
        "I would like to know the status of my leave application."
    ]

    for complaint in test_complaints:
        print("\nComplaint:", complaint)
        print("Sentiment:", analyze_sentiment(complaint))
