// Run: mongosh employees.mongodb.js
db = db.getSiblingDB("companyDB");

// Setup (drop makes the file safe to run again)
db.employees.drop();
db.employees.insertMany([
  { id: 1, name: "Anil Kumar", department: "HR", designation: "Manager", salary: 55000, leavesLeft: 12 },
  { id: 2, name: "Pooja Sharma", department: "IT", designation: "Developer", salary: 60000, leavesLeft: 8 },
  { id: 3, name: "Rahul Verma", department: "IT", designation: "Tester", salary: 45000, leavesLeft: 0 },
  { id: 4, name: "Sneha Nair", department: "Finance", designation: "Accountant", salary: 48000, leavesLeft: 5 },
  { id: 5, name: "Karan Malhotra", department: "HR", designation: "Executive", salary: 35000, leavesLeft: 10 },
  { id: 6, name: "Divya Reddy", department: "Finance", designation: "Analyst", salary: 52000, leavesLeft: 0 }
]);

print("Q5: New joining");
db.employees.insertOne(
  { id: 7, name: "Meera Joshi", department: "IT", designation: "Developer", salary: 58000, leavesLeft: 15 }
);
printjson(db.employees.find({ department: "IT" }).toArray());

print("Q6: Salary search");
printjson(db.employees.find(
  { salary: { $gte: 45000, $lte: 55000 } },
  { _id: 0, name: 1, salary: 1 }
).toArray());

print("Q7: Leave planning");
printjson(db.employees.find(
  { department: { $in: ["HR", "Finance"] }, leavesLeft: { $gte: 1 } }
).sort({ salary: -1 }).toArray());

print("Q8: Yearly increment");
printjson(db.employees.updateMany({ department: "IT" }, { $inc: { salary: 4000 } }));
printjson(db.employees.updateOne({ id: 2 }, { $addToSet: { skills: "team-lead" } }));
printjson(db.employees.find({ department: "IT" }).toArray());

print("Q9: End-of-month update");
printjson(db.employees.bulkWrite([
  { insertOne: { document: { id: 8, name: "Amit Singh", department: "IT", designation: "Developer", salary: 50000, leavesLeft: 10 } } },
  { updateOne: { filter: { id: 1 }, update: { $inc: { leavesLeft: -2 } } } },
  { updateOne: { filter: { id: 25 }, update: { $set: { salary: 40000 } }, upsert: true } },
  { deleteMany: { filter: { leavesLeft: 0 } } }
]));
printjson(db.employees.find().toArray());
