const express = require("express");
const router = express.Router();
const DeptHeadControllers = require("../controllers/DeptHead");
const { auth } = require("../middleware/auth")

router.post("/DeptHeadLogin",DeptHeadControllers.DeptHeadLogin);
router.get(
    "/getGuidelines",
   DeptHeadControllers.getAllGuidelines
  )
//Groups
router.get("/getAllSubjectNamesByDepartment",auth, DeptHeadControllers.getAllSubjectNamesByDepartment);
router.post("/addGroup",auth, DeptHeadControllers.addGroup);
router.get("/getMembersNotInAnyGroup", DeptHeadControllers.getMembersNotInAnyGroup);
router.post("/addMembersToGroup", DeptHeadControllers.addMembersToGroup);
router.post("/viewGroupMembers", DeptHeadControllers.viewMembersOfGroup);
router.post("/deleteMembersFromGroup", DeptHeadControllers.deleteMembersFromGroup);
router.get("/getNotifications", [auth, DeptHeadControllers.getNotificationsByUserId]);
router.post("/setNotificationSeen", [auth, DeptHeadControllers.setNotificationSeen]);
router.post("/updateSubjects", auth, DeptHeadControllers.updateSubjects);
router.get("/getAllEducatorRequirements", [auth,DeptHeadControllers.getAllRequirements]);

router.get(
  "/getAvailableCurriculums",
  DeptHeadControllers.getAllGuidelines
);
router.post("/deleteCurriculum", DeptHeadControllers.deleteGuideline);
router.post("/addCurriculum", DeptHeadControllers.addCurriculum);
module.exports = router;