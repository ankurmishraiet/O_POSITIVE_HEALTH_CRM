const asyncHandler = require("./asyncHandler");

// Makes the 5 basic functions (list, get one, create, update, delete) for any model
const makeCrud = (Model, populateField) => {
  const hasPatient = !!Model.schema.path("patient");

  const getAll = asyncHandler(async (req, res) => {
    const filter = {};
    if (hasPatient && req.query.patient) filter.patient = req.query.patient;
    if (req.query.status) filter.status = req.query.status;

    let query = Model.find(filter).sort({ createdAt: -1 });
    if (populateField) query = query.populate(populateField, "name");
    res.json(await query);
  });

  const getOne = asyncHandler(async (req, res) => {
    let query = Model.findById(req.params.id);
    if (populateField) query = query.populate(populateField, "name");
    const item = await query;

    if (!item) {
      res.status(404);
      throw new Error("Not found");
    }
    res.json(item);
  });

  const create = asyncHandler(async (req, res) => {
    const item = await Model.create(req.body);
    res.status(201).json(item);
  });

  const update = asyncHandler(async (req, res) => {
    const item = await Model.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!item) {
      res.status(404);
      throw new Error("Not found");
    }
    res.json(item);
  });

  const remove = asyncHandler(async (req, res) => {
    const item = await Model.findByIdAndDelete(req.params.id);

    if (!item) {
      res.status(404);
      throw new Error("Not found");
    }
    res.json({ message: "Deleted successfully" });
  });

  return { getAll, getOne, create, update, remove };
};

module.exports = makeCrud;
