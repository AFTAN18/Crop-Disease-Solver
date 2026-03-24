const dbService = require("../services/dbService");

exports.getAllDiseases = async (req, res, next) => {
  try {
    const diseases = await dbService.getAllDiseases();
    res.status(200).json(diseases);
  } catch (error) {
    next(error);
  }
};
