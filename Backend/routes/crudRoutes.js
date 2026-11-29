const express = require("express");
const makeCrud = require("../utils/crudController");

// Builds a router with GET, POST, PUT, DELETE for any model
const crudRoutes = (Model, populateField) => {
  const router = express.Router();
  const crud = makeCrud(Model, populateField);

  router.route("/").get(crud.getAll).post(crud.create);
  router.route("/:id").get(crud.getOne).put(crud.update).delete(crud.remove);

  return router;
};

module.exports = crudRoutes;
