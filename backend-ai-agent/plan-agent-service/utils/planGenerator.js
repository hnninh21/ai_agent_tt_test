function generateStudyPlan(goals, schedule, userId) {
  const plan = [];
  const today = new Date();

  goals.forEach((goal, index) => {
    for (let i = 0; i < schedule.length; i++) {
      const { dayOfWeek, subject } = schedule[i];

      if (subject === goal.subject) {
        const offset = (index + i) % 7;
        const date = new Date(today);
        date.setDate(date.getDate() + offset);

        plan.push({
          userId,
          date: date.toISOString().split('T')[0],
          subject: goal.subject,
          goalDescription: goal.goalDescription,
        });
      }
    }
  });

  return plan;
}

module.exports = { generateStudyPlan };
