// Grade + SGPA calculator (10-point scale)
export const getGrade = (marks, max = 100) => {
  const pct = (marks / max) * 100;
  if (pct >= 90) return { grade: "O",  points: 10 };
  if (pct >= 80) return { grade: "A+", points: 9  };
  if (pct >= 70) return { grade: "A",  points: 8  };
  if (pct >= 60) return { grade: "B+", points: 7  };
  if (pct >= 50) return { grade: "B",  points: 6  };
  if (pct >= 40) return { grade: "C",  points: 5  };
  return           { grade: "F",  points: 0  };
};

export const calcSGPA = (subjects) => {
  // subjects = [{ marks, max_marks, credits }]
  // Agar credits nahi hain — equal weight assume karo
  const total    = subjects.reduce((s, sub) => s + getGrade(sub.marks, sub.max_marks).points, 0);
  return +(total / subjects.length).toFixed(2);
};