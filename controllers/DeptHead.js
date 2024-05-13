const { configDotenv } = require("dotenv");
const { CurriculumStatus, Groups, DeptHeadLogin, DeptHeadNotification, Guidelines, Requirements} = require("../classes/DeptHead");
const { CurriculumContent } = require("../classes/CurriculumDeveloper");
const { jwtSecretKey } = require("../config/configKeys");
const jwt = require("jsonwebtoken");
const DocumentFeedback = require("../models/documentFeedback");

const generateToken = (user) => {
    const token = jwt.sign(
      {
        id: user.id,
        role: user.role,
        name: user.name,
        email: user.email,
        department:user.department
      },
      jwtSecretKey
    );
    return {
      success: true,
      token: token,
    };
  };

exports.DeptHeadLogin = async (req, res) => {
    try {
      let { email, password } = req.body;
      let ans = await DeptHeadLogin.findDeptHeadByEmail(email);
      console.log("ans...", ans);
      if (ans.length === 0) {
        res.send({ message: "Wrong user selected or Invalid Credentials" });
      } else {
        if (ans[0].password === password) {
          let user = {
            id: ans[0]["id"],
            role: "DepartmentHead",
            name: ans[0]["name"],
            email: email,
            department: ans[0]["department"],
          };
          console.log("user...",user);
          const token = generateToken(user);
          console.log(token)
          res.send({
            message: "Login Successful",
            token: token,
            role: "DepartmentHead",
          });
        } else {
          res.send({ error: "Invalid Credentials" });
        }
      }
    } catch (error) {
      res.status(500).send({ error: "Internal Server Error" });
    }
  };

  exports.getAllGuidelines = async (req, res, next) => {
    try {
      console.log('print')
      let ans = await Guidelines.getAllGuidelines();
      try {
        let guidelines = [];
        for (let i = 0; i < ans.length; i++) {
          let n = {
            id: ans[i].id,
            title: ans[i].title,
            description: ans[i].description,
            mongo_file_id: ans[i].mongo_file_id,
            creation_date: ans[i].creation_date,
            last_modified_date: ans[i].last_modified_date,
          };
          guidelines.push(n);
        }
        res.send({ guidelines });
      } catch (error) {
        console.log(error);
      }
  
    } catch (error) {
      console.log(error);
    }
  };
exports.getAllSubjectNamesByDepartment = async (req, res, next) => {
  try {
    let  deptHead  = await DeptHeadLogin.findDeptHeadById(req.userId);
    let ans = await Groups.getAllSubjectNamesByDepartment(deptHead[0].department);
    try {
      let subjects = [];
      for (let i = 0; i < ans.length; i++) {
        let n = {
          id: ans[i].id,
          department: ans[i].department,
          subject_name: ans[i].subject_name,
          creation_date: ans[i].creation_date,
        };
        subjects.push(n);
      }
      res.send({ subjects });
    } catch (error) {
      console.log(error);
    }
  } catch (error) {
    console.log(error);
  }
};

exports.addGroup = async (req, res, next) => {
  try {
    let { id, subject_name } = req.body;
    let error_flag = false;
    let departmentHead = await DeptHeadLogin.findDeptHeadById(req.userId);
    let department = departmentHead[0].department;
    let a = await Groups.addGroup(id, department, subject_name);
    console.log(a)
    if (a === "error") {
      error_flag = true;
    }

    if (error_flag) {
      res.send({ error: "Error while adding group" });
    } else {
      res.send({ message: "Group Added Successfully" });
    }
  } catch (error) {
    res.send({ error: "Error while adding group" });
  }
};


exports.getMembersNotInAnyGroup = async (req, res, next) => {
  try {
    let departmentHead = await DeptHeadLogin.findDeptHeadById(req.userId);
    let ans = await Groups.getMembersNotInAnyGroup(departmentHead[0].department);
    try {
      let members = [];
      for (let i = 0; i < ans.length; i++) {
        let n = {
          id: ans[i].id,
          name: ans[i].name,
          email: ans[i].email,
          gender: ans[i].gender,
          university: ans[i].university,
          college: ans[i].college,
        };
        members.push(n);
      }
      res.send({ members });
    } catch (error) {
      console.log(error);
    }
  } catch (error) {
    console.log(error);
  }
};

exports.addMembersToGroup = async (req, res, next) => {
      try {
        let { ids, group_id } = req.body;
        let error_flag = false;
        for (let i = 0; i < ids.length; i++) {
          let member_id = ids[i];

          let a = await Groups.addMemberToGroup(
            member_id,
            group_id
          );
          if(a === "error"){
            error_flag = true
          }
        }
        if(error_flag){
          res.send({error : "Error while adding members to group"})
        }
        else{
          res.send({ message: "Members Added Successfully" });
        }
        
      } catch (error) {
        res.send({error : "Error while adding members to group"})
      }
    
  
};

exports.deleteMembersFromGroup = async (req, res, next) => {
  try {
    console.log("req.body ====================>",req.body)
    let { ids, group_id } = req.body;
    let error_flag = false;
    for (let i = 0; i < ids.length; i++) {
      let member_id = ids[i];

      let a = await Groups.deleteMemberFromGroup(
        member_id,
        group_id
      );
      if(a === "error"){
        error_flag = true
      }
    }
    if(error_flag){
      res.send({error : "Error while deleting members from group"})
    }
    else{
      res.send({ message: "Members deleted Successfully" });
    }
    
  } catch (error) {
    res.send({error : "Error while deleting members to group"})
  }
};

exports.viewMembersOfGroup = async (req, res, next) => {
  try {
    let {group_id}  = req.body;
    let ans = await Groups.viewGroupMembers(group_id);

    try {
      let members = [];
      for (let i = 0; i < ans.length; i++) {
        let cd = {
          id: ans[i].id,
          name: ans[i].name,
          email: ans[i].email,
          gender: ans[i].gender,
          university: ans[i].university,
          college: ans[i].college,
        };
        members.push(cd);
      }
      res.send({ members });
    } catch (error) {
      console.log(error);
    }
  } catch (error) {
    console.log(error);
  }
};
exports.getNotificationsByUserId = async (req, res, next) => {
  try {
    let user_id = req.userId;
    let notifications = await DeptHeadNotification.getNotificationsByDeptHeadId(
      user_id
    );
    res.send({ notifications });
    //console.log(notifications);
  } catch (error) {
    console.log(error);
  }
};
exports.setNotificationSeen = async (req, res, next) => {
  try {
    let { user_id, user_token } = req.body;
    await DeptHeadNotification.setNotificationSeen(user_id);
    res.send({ message: "Notification seen status updated" });
    console.log("Hello...")
  } catch (error) {
    console.log(error);
  }
};

exports.deleteNotification = async (req, res, next) => {
  try {
    const { user_id, guideline_id } = req.body;
    await DeptHeadNotification.deleteNotification(user_id, guideline_id);
    res.send({ message: "Notification deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).send({ error: "Internal server error" });
  }
};
exports.getAvailableCurriculum = async (req, res, next) => {
  try {
    const department = "Computer Engineering";
    let ans = await CurriculumStatus.getAvailableCurriculum(department);
    try {
      let guidelines = [];
      for (let i = 0; i < ans.length; i++) {
        let n = {
          id: ans[i].id,
          mongo_file_id: ans[i].mongo_file_id,
          department: ans[i].department,
          status: ans[i].status,
          message: ans[i].message,
          title: ans[i].title
        };
        guidelines.push(n);
      }
      res.send({ guidelines });
    } catch (error) {
      console.log(error);
    }
  } catch (error) {
    console.log(error);
  }
};

exports.addCurriculum = async (req, res, next) => {
  try {
    let { id, title, description, mongo_file_id,department } = req.body;
    let error_flag = false;

    let a = await CurriculumStatus.addGuideline(
      id,
      title,
      description,
      department,
      mongo_file_id,
    );
    if (a === "error") {
      error_flag = true;
    }

    if (error_flag) {
      res.send({ error: "Error Occured while adding Curriculum" });
    } else {
      res.send({ message: "Curriculum added successfully" });
    }
  } catch (error) {
    res.send({ error: "Error Occured while adding Curriculum" });
  }
};
exports.deleteCurriculumDraft = async (req, res, next) => {
  try {
    let { subjectName } = req.body;
    await CurriculumStatus.deleteGuideline(subjectName);
    res.send({ message: "Curriculum Retracted successfully" });
  } catch (error) {
    console.log(error);
  }
};

exports.updateSubjects = async (req, res, next) => {
  try {
    let subjects = req.body.subjects;
    let deptHead = await DeptHeadLogin.findDeptHeadById(req.userId);
    try {
      let c = 0;
      for (let i = 0; i < subjects.length; i++) {
        let subject_id = subjects[i].subject_id;
        let findSubject = await CurriculumContent.getSubjectByID(subject_id);
        if (findSubject.length === 0) {
          //creating new subject
          // let {subject_id,name,department,subject_code,semester,type,learning,tutorial,practical,credits}=req.body;
          await CurriculumContent.insertNewSubject(
            subjects[i].subject_id,
            subjects[i].name,
            deptHead[0].department,
            subjects[i].subject_code,
            subjects[i].semester,
            subjects[i].type,
            subjects[i].learning,
            subjects[i].tutorial,
            subjects[i].practical,
            subjects[i].credits
          );
          // res.send({
          //   message: "Subject Added Successfully",
          // });
        } else {
          //update existing row
          console.log(i, subjects[i]);
          await CurriculumContent.updateSubject(
            subjects[i].subject_id,
            subjects[i].name,
            subjects[i].department,
            subjects[i].subject_code,
            subjects[i].semester,
            subjects[i].type,
            subjects[i].learning,
            subjects[i].tutorial,
            subjects[i].practical,
            subjects[i].credits
          );
          // res.send({
          //   message: "Subject Updated Successfully",
          // });
        }
        c += 1;
      }
      if (c === subjects.length) {
        res.send({ message: "Updated" });
      }
    } catch (error) {
      console.log(error);
      res.send({ error });
    }
  } catch (error) {
    console.log(error);
    res.send({ error });
  }
};

exports.getAllRequirements = async (req, res, next) => {
  try {
    // console.log("requirements.....",req.details)
    // console.log("requirements.....",req)
    console.log("Requirements...", req.userId);
    let ans = await Requirements.getAllRequirements();
    try {
      let requirements = [];
      for (let i = 0; i < ans.length; i++) {
        let n = {
          RowNum: ans[i].RowNum,
          id: ans[i].id,
          educator_name: ans[i].educator_name,
          department: ans[i].department,
          subject: ans[i].subject,
          requirement_text: ans[i].requirement_text,
          created_date: ans[i].created_date,
        };
        requirements.push(n);
      }
      res.send({ requirements });
    } catch (error) {
      console.log(error);
    }
  } catch (error) {
    console.log(error);
  }
};

exports.getDeptHeadDept = async (req, res, next) => {
  try {
    let ans = await DeptHeadLogin.findDeptHeadById(req.userId);
    res.send({ department: ans[0].department });
  } catch (error) {
    console.log(error);
  }
}

exports.submitDocument = async (req, res) => {
  const { feedback, documentId, creatorId, creatorName, creatorRole } = req.body;
  try {
    const newFeedback = new DocumentFeedback({
      feedback,
      documentId,
      creatorId,
      creatorName,
      creatorRole,
    })
    const resp = await newFeedback.save();
    res.status(200).send({ message: "Feedback Submitted Successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ error: "Internal Server Error" });
  }
}

exports.getFeedbackByDocumentId = async (req, res) => {
  try {
    const  documentId  = req.params.documentId;
    const feedbacks = await DocumentFeedback.find({ documentId });
    res.status(200).send({ feedbacks });
  } catch (error) {
    res.status(500).send({ error: "Internal Server Error" });
  }
}

