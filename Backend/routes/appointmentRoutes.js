const express = require("express");
const { getAll, getOne, create, update, remove } = require("../controllers/appointmentController");

const router = express.Router();

router.route("/").get(getAll).post(create);
router.route("/:id").get(getOne).put(update).delete(remove);

module.exports = router;
