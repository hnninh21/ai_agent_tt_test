const Plan = require('../models/Plan');
const axios = require('axios');

exports.generatePlan = async (req, res) => {
  const { goals, schedule } = req.body;
  const userId = req.user.userId;

  try {
    // 🔁 Gọi AI để sinh kế hoạch
    const aiPlanRes = await axios.post('http://ai-agent-service:6004/plan', {
      goals,
      schedule
    }, {
      headers: { Authorization: req.headers.authorization }
    });

    const aiPlans = aiPlanRes.data.plan || [];
    if (!Array.isArray(aiPlans)) {
      throw new Error('Phản hồi từ AI không phải là mảng kế hoạch hợp lệ.');
    }

    // 📚 Lấy gợi ý học liệu cho từng kế hoạch
    const enrichedPlans = await Promise.all(aiPlans.map(async (item) => {
      try {
        const suggestRes = await axios.post('http://ai-agent-service:6004/suggest', {
          subject: item.subject,
          goal: item.goalDescription
        }, {
          headers: { Authorization: req.headers.authorization }
        });

        return {
          ...item,
          userId,
          suggestedResources: suggestRes.data.suggestions || '',
          generatedAt: new Date() // 🆕 Gắn thời điểm tạo
        };
      } catch (err) {
        console.error('❌ Lỗi khi gọi AI /ai/suggest:', err.message);
        return {
          ...item,
          userId,
          suggestedResources: '',
          generatedAt: new Date() // ✅ Vẫn gắn timestamp nếu lỗi suggest
        };
      }
    }));

    // 💾 Lưu kế hoạch mới, KHÔNG xoá kế hoạch cũ nữa
    await Plan.insertMany(enrichedPlans);

    res.status(201).json({
      message: 'AI plan generated successfully.',
      plan: enrichedPlans
    });

  } catch (err) {
    console.error('❌ Lỗi khi sinh kế hoạch từ AI:', err.message);
    res.status(500).json({
      error: 'Không thể sinh kế hoạch học tập từ AI.',
      detail: err.message
    });
  }
};

exports.getPlan = async (req, res) => {
  try {
    const plan = await Plan.find({ userId: req.user.userId }).sort({ generatedAt: -1 });
    res.json(plan);
  } catch (err) {
    console.error('❌ Lỗi khi lấy kế hoạch:', err.message);
    res.status(500).json({ error: 'Không thể lấy kế hoạch học tập.' });
  }
};
