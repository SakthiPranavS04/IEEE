import ResearchPaper from '../models/ResearchPaper.js';

export const getResearchPapers = async (req, res) => {
  try {
    const papers = await ResearchPaper.find({});
    res.json(papers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createResearchPaper = async (req, res) => {
  try {
    const paper = new ResearchPaper(req.body);
    const createdPaper = await paper.save();
    res.status(201).json(createdPaper);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateResearchPaper = async (req, res) => {
  try {
    const paper = await ResearchPaper.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (paper) {
      res.json(paper);
    } else {
      res.status(404).json({ message: 'Research paper not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteResearchPaper = async (req, res) => {
  try {
    const paper = await ResearchPaper.findByIdAndDelete(req.params.id);
    if (paper) {
      res.json({ message: 'Research paper removed' });
    } else {
      res.status(404).json({ message: 'Research paper not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
