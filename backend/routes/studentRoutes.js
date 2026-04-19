const express = require('express');
const controller = require('../controllers/studentController');

const router = express.Router();

router.post('/students', controller.createStudent);
router.get('/students', controller.getStudents);
router.put('/students/:id', controller.updateStudent);
router.delete('/students/:id', controller.deleteStudent);
router.patch('/students/:id/increment', controller.incrementCompleted);
router.get('/reminders/inactive', controller.getInactiveStudentsToday);

module.exports = router;
