
def determine_priority(complaint):

    text = complaint.lower()

    critical_keywords = [
        "fire",
        "electrical hazard",
        "exposed wiring",
        "gas leak",
        "immediate danger",
        "unsafe machinery",
        "physical danger"
    ]

    high_keywords = [
    "salary withheld",
    "salary not credited",
    "salary has not been credited",
    "salary has not been paid",
    "unpaid salary",
    "salary delayed",
    "severe workload",
    "working overtime",
    "unsafe working conditions"
]

    medium_keywords = [
        "manager ignores",
        "unfair treatment",
        "leave rejected",
        "excessive workload",
        "work pressure",
        "attendance issue"
    ]

    # Check critical conditions first
    if any(word in text for word in critical_keywords):
        return "Critical"

    # Check high priority conditions
    elif any(word in text for word in high_keywords):
        return "High"

    # Check medium priority conditions
    elif any(word in text for word in medium_keywords):
        return "Medium"

    # Default priority
    else:
        return "Low"


# Test the priority engine
if __name__ == "__main__":

    complaints = [
        "There is exposed wiring near my desk.",
        "My salary has not been credited.",
        "My manager ignores my concerns.",
        "I want more career development opportunities."
    ]

    for complaint in complaints:

        priority = determine_priority(complaint)

        print("\nComplaint:", complaint)
        print("Priority:", priority)
