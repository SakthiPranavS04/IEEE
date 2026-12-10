import Achievement from '../models/Achievement.js';
import Setting from '../models/Setting.js';

export const getAchievements = async (req, res) => {
  try {
    const items = await Achievement.find({}).sort({ createdAt: -1 });
    if (items.length > 0) {
      return res.json(items);
    }
    // Fallback cleanly to stored ieee_achievements setting if dedicated collection is empty
    const setting = await Setting.findOne({ key: 'ieee_achievements' });
    if (setting && setting.value) {
      const parsed = typeof setting.value === 'string' ? JSON.parse(setting.value) : setting.value;
      if (Array.isArray(parsed)) {
        return res.json(parsed);
      }
    }
    res.json([]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createAchievement = async (req, res) => {
  try { const item = new Achievement(req.body); const created = await item.save(); res.status(201).json(created); }
  catch (error) { res.status(400).json({ message: error.message }); }
};

export const updateAchievement = async (req, res) => {
  try { const item = await Achievement.findOneAndUpdate({ id: req.params.id }, req.body, {new:true});
    if (item) res.json(item); else res.status(404).json({ message: 'Not found' });
  } catch (error) { res.status(400).json({ message: error.message }); }
};

export const deleteAchievement = async (req, res) => {
  try { const item = await Achievement.findOneAndDelete({ id: req.params.id });
    if (item) res.json({ message: 'Removed' }); else res.status(404).json({ message: 'Not found' });
  } catch (error) { res.status(500).json({ message: error.message }); }
};