
import pandas as pd
import random
from pathlib import Path

# Make the results reproducible
random.seed(42)

# Different contextual variations
contexts = [
    "This issue has been continuing for several weeks.",
    "I have already tried to resolve this through the usual process.",
    "I would appreciate a timely resolution.",
    "This situation is affecting my daily work.",
    "I have raised this concern previously but have not received a solution.",
    "I would like the concerned department to look into this matter.",
    "The situation is creating unnecessary difficulties for me.",
    "I need assistance in resolving this issue.",
    "I am concerned that this problem may continue if no action is taken.",
    "Please review this matter and provide an update."
]

# Complaint descriptions and their assigned priorities
grievances = {
    "Salary / Payroll": [
        ("my monthly salary has not been credited", "High"),
        ("my overtime payment is missing from the payslip", "High"),
        ("there is an incorrect deduction in my salary", "Medium"),
        ("my salary was credited later than the scheduled date", "Medium"),
        ("my bonus payment has not been processed", "Medium"),
        ("my salary slip contains incorrect payment details", "Low"),
        ("my reimbursement has not been processed", "Medium"),
        ("my final settlement is still pending", "High"),
        ("my salary has been withheld without an explanation", "Critical"),
        ("my attendance-based payment has been calculated incorrectly", "Low")
    ],

    "Workload / Working Conditions": [
        ("I am regularly assigned more work than I can manage", "High"),
        ("I am expected to work beyond my scheduled hours every day", "High"),
        ("there are not enough employees to manage the workload", "Medium"),
        ("I am not getting sufficient breaks during my shift", "Medium"),
        ("the office workspace is uncomfortable", "Low"),
        ("I am frequently assigned tasks outside my responsibilities", "Medium"),
        ("the workload is affecting my ability to maintain work quality", "High"),
        ("the office ventilation is inadequate", "Medium"),
        ("I am required to work extra hours without proper scheduling", "High"),
        ("the work environment is disrupting my concentration", "Low")
    ],

    "Managerial Behaviour": [
        ("my manager speaks to me disrespectfully during meetings", "High"),
        ("my manager does not listen to my work-related concerns", "Medium"),
        ("my manager assigns tasks without clear instructions", "Medium"),
        ("my manager takes credit for my contributions", "High"),
        ("my manager provides inconsistent feedback", "Low"),
        ("my manager treats team members unfairly", "High"),
        ("my manager frequently changes deadlines without notice", "Medium"),
        ("my manager does not acknowledge my work", "Low"),
        ("my manager criticizes employees in front of colleagues", "High"),
        ("my manager does not provide the support needed to complete tasks", "Medium")
    ],

    "Leave / Attendance": [
        ("my approved leave has not been updated in the system", "Medium"),
        ("my attendance was marked incorrectly", "Medium"),
        ("my leave request has been rejected without an explanation", "Medium"),
        ("the attendance portal is not recording my login time", "Low"),
        ("my medical leave balance is incorrect", "Medium"),
        ("my leave balance has been deducted incorrectly", "High"),
        ("my attendance was marked absent despite being present", "High"),
        ("the leave approval process is taking too long", "Low"),
        ("my shift attendance record is missing", "Medium"),
        ("my approved leave was cancelled without informing me", "High")
    ],

    "Career Growth / Performance": [
        ("I have not received a promotion despite meeting the requirements", "Medium"),
        ("my performance review does not reflect my actual contributions", "High"),
        ("I am not receiving opportunities to learn new skills", "Low"),
        ("my career development plan has not been discussed", "Low"),
        ("my appraisal results have not been communicated", "Medium"),
        ("I have not received feedback about my performance", "Low"),
        ("training opportunities are not being distributed fairly", "Medium"),
        ("my promotion decision has been delayed without an explanation", "Medium"),
        ("my performance targets are unclear", "Low"),
        ("my contributions were not considered during the appraisal process", "High")
    ],

    "Workplace Safety": [
        ("there is an exposed electrical wire in the office", "Critical"),
        ("the emergency exit is blocked", "Critical"),
        ("the fire safety equipment is not functioning properly", "Critical"),
        ("the office floor is slippery and creates a fall risk", "High"),
        ("the workplace has inadequate lighting", "Medium"),
        ("the first aid supplies are not available", "High"),
        ("the office equipment appears damaged and unsafe", "High"),
        ("there are no clear emergency evacuation instructions", "High"),
        ("the drinking water facility appears unhygienic", "Medium"),
        ("the workplace temperature is uncomfortable", "Low")
    ]
}

# Generate the dataset
records = []

for category, complaints in grievances.items():

    for complaint, priority in complaints:

        for context in contexts:

            full_complaint = (
                f"I am reporting that {complaint}. {context}"
            )

            records.append({
                "complaint_text": full_complaint,
                "category": category,
                "priority": priority
            })

# Shuffle records so categories are not grouped together
random.shuffle(records)

# Convert records into a Pandas DataFrame
df = pd.DataFrame(records)

# Save the CSV file inside the data folder
output_path = Path(__file__).parent / "data" / "grievances.csv"

df.to_csv(output_path, index=False)

# Display dataset information
print("Dataset generated successfully!")
print("----------------------------------")
print("Total records:", len(df))
print("\nCategory distribution:")
print(df["category"].value_counts())

print("\nPriority distribution:")
print(df["priority"].value_counts())

print("\nFirst five records:")
print(df.head())

print("\nSaved at:", output_path)
