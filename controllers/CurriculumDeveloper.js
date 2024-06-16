const {
  curriculumDeveloperAuth,
  curriculumDeveloperFeatures,
  CurriculumDeveloperNotification,
  CurriculumDeveloperLogin,
  Guidelines,
  Requirements,
  CDLogin,
  CurriculumContent,
} = require("../classes/CurriculumDeveloper");
const { DeptHeadLogin } = require("../classes/DeptHead");
const document = require("../models/document");
const save = require("../models/save");
const Chat = require("../models/chat");
const Message = require("../models/message");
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
exports.profileDevelopment = async (req, res) => {
  let { id } = req.body;
  let ans = await curriculumDeveloperFeatures.profileDevelopment(id);
  res.send({ ans });
};

exports.findCDDepartment = async (req, res) => {
  try {
    let id = req.userId;
    let ans = await CDLogin.findCDById(id);
    res.send({ department: ans[0]["department"] });
  } catch (error) {
    console.log(error);
    res.send({ error: "Error" });
  }
};

exports.GetAllSubjects = async (req, res, next) => {
  try {
    let cd_id = req.userId;
    let cd = await CDLogin.findCDById(cd_id);
    if (cd.length === 0) {
      res.send({
        message: "This User is not Authorised",
      });
    } else {
      let ans = await curriculumDeveloperFeatures.getAllSubjects();
      try {
        let subjects = [];
        for (let i = 0; i < ans.length; i++) {
          let n = {
            subject_id: ans[i].subject_id,
            name: ans[i].name,
            department: ans[i].department,
            list_resource_id: ans[i].list_resource_id,
            subject_code: ans[i].subject_code,
          };
          subjects.push(n);
        }
        res.send({ subjects });
      } catch (error) {
        console.log(error);
      }
    }
  } catch (error) {
    console.log(error);
    res.send({ error: "Subjects Not Found" });
  }
};
exports.CDRegistration = async (req, res, next) => {
  try {
    console.log("body....", req.body);
    const {
      id,
      email,
      name,
      gender,
      university,
      department,
      specializationDomain,
      college,
      mongo_file_id,
      password,
    } = req.body;
    let existingCD = await CDLogin.findCDByEmail(email);
    console.log(req.body);
    if (existingCD.length > 0) {
      return res.send({ message: "User with same email already registered" });
    }
    await curriculumDeveloperFeatures.insertCD(
      id,
      email,
      name,
      gender,
      university,
      department,
      specializationDomain,
      college,
      mongo_file_id,
      password
    );
    console.log("hello", req.body);
    res.send({
      message: "Curriculum Developer registration successful",
    });
  } catch (error) {
    // console.error(error);
    res.status(500).send({ error: "Internal Server Error" });
  }
};

exports.GetAllSubjectsByDepartment = async (req, res, next) => {
  const department = req.params && req.params.department;
  if (!department) {
    return res.status(400).send({ err: " missing Department" });
  }

  try {
    let cd_id = req.userId;
    let cd = await CDLogin.findCDById(cd_id);
    // console.log(cd);
    if (cd.length === 0) {
      res.send({
        message: "This User is not Authorised",
      });
    } else {
      let ans = await curriculumDeveloperFeatures.getAllSubjectsByDepartment(
        department
      );
      try {
        let subjects = [];
        for (let i = 0; i < ans.length; i++) {
          let n = {
            subject_id: ans[i].subject_id,
            name: ans[i].name,
            department: ans[i].department,
            list_resource_id: ans[i].list_resource_id,
            subject_code: ans[i].subject_code,
          };
          subjects.push(n);
        }
        res.send({ subjects });
      } catch (error) {
        console.log(error);
      }
    }
  } catch (error) {
    console.log(error);
    res.send({ error: "Error Getting Subjects" });
  }
};

exports.GetDraftBySubjects = async (req, res, next) => {
  const subject_name = req.params && req.params.subject_name;
  if (!subject_name) {
    return res.status(400).send({ err: " missing Subject" });
  }
  try {
    let cd_id = req.userId;
    let cd = await CDLogin.findCDById(cd_id);
    // console.log(cd);
    if (cd.length === 0) {
      res.send({
        message: "This User is not Authorised",
      });
    } else {
      let ans = await curriculumDeveloperFeatures.getDraftBySubject(
        subject_name
      );
      try {
        let drafts = [];
        for (let i = 0; i < ans.length; i++) {
          let n = {
            id: ans[i].id,
            subject_id: ans[i].subject_id,
            draft_content_filename: ans[i].draft_content_filename,
            draft_head_id: ans[i].draft_head_id,
            creation_date: ans[i].creation_date,
            subject_name: ans[i].name,
            department: ans[i].department,
            list_resource_id: ans[i].list_resource_id,
            subject_code: ans[i].subject_code,
          };
          drafts.push(n);
        }
        res.send({ drafts });
      } catch (error) {
        console.log(error);
      }
    }
  } catch (error) {
    console.log(error);
    res.send({ error: "Error Getting Drafts" });
  }
};

exports.getSubjectName = async (req, res, next) => {
  let cd_id = req.userId;
  //console.log(cd_id)
  let ans = await curriculumDeveloperFeatures.getSubjectName(cd_id);
  let subject_name = ans[0]["subject_name"];
  res.send({ subject_name });
};

exports.GetDraftByDepartment = async (req, res, next) => {
  const department = req.params && req.params.department;
  if (!department) {
    return res.status(400).send({ err: " missing Subject" });
  }
  try {
    let cd_id = req.userId;
    let cd = await CDLogin.findCDById(cd_id);
    // console.log(cd);
    if (cd.length === 0) {
      res.send({
        message: "This User is not Authorised",
      });
    } else {
      let ans = await curriculumDeveloperFeatures.getDraftByDepartment(
        department
      );
      try {
        let drafts = [];
        for (let i = 0; i < ans.length; i++) {
          let n = {
            id: ans[i].id,
            subject_id: ans[i].subject_id,
            draft_content_filename: ans[i].draft_content_filename,
            draft_head_id: ans[i].draft_head_id,
            creation_date: ans[i].creation_date,
            subject_name: ans[i].name,
            department: ans[i].department,
            list_resource_id: ans[i].list_resource_id,
            subject_code: ans[i].subject_code,
          };
          drafts.push(n);
        }
        res.send({ drafts });
      } catch (error) {
        console.log(error);
      }
    }
  } catch (error) {
    console.log(error);
    res.send({ error: "Error Getting Drafts" });
  }
};

exports.GetResourceBySubject = async (req, res, next) => {
  const name = req.params && req.params.name;
  if (!name) {
    return res.status(400).send({ err: " missing file name" });
  }
  try {
    let cd_id = req.userId;
    let cd = await CDLogin.findCDById(cd_id);
    // console.log(cd);
    if (cd.length === 0) {
      res.send({
        message: "This User is not Authorised",
      });
    } else {
      let ans = await curriculumDeveloperFeatures.getResourceBySubject(name);
      try {
        let resources = [];
        if (ans.length > 0) {
          for (let i = 0; i < ans.length; i++) {
            let n = {
              id: ans[i].id,
              subject_id: ans[i].subject_id,
              code: ans[i].code,
              name: ans[i].name,
              author: ans[i].author,
              rating: ans[i].rating,
              creation_time: ans[i].creation_time,
            };
            resources.push(n);
          }
        }
        res.send({ resources });
      } catch (error) {
        console.log(error);
      }
    }
  } catch (error) {
    console.log(error);
    res.send({ error: "Subjects Not Found" });
  }
};

exports.AddPinnedResources = async (req, res, next) => {
  try {
    let cd_id = req.userId;
    let cd = await CDLogin.findCDById(cd_id);
    // console.log(cd);
    if (cd.length === 0) {
      res.send({
        message: "This User is not Authorised",
      });
    } else {
      let { id, resource } = req.body;
      let all_pinned_resources =
        await curriculumDeveloperFeatures.getPinnedResourcesById(id);
      if (all_pinned_resources[0].pinned_resources !== null) {
        let array = all_pinned_resources[0].pinned_resources.split("#");

        if (array.indexOf(resource) === -1) {
          let pinned_resources =
            all_pinned_resources[0].pinned_resources + "#" + resource;
          await curriculumDeveloperFeatures.addPinnedResources(
            pinned_resources,
            id
          );
        }
      } else {
        await curriculumDeveloperFeatures.addPinnedResources(resource, id);
      }
      res.send({ message: "Resource Added Sucessufully" });
    }
  } catch (error) {
    console.log(error);
    res.send({ error: "Cannot Add Resource" });
  }
};

exports.AddPinnedSubjects = async (req, res, next) => {
  try {
    let cd_id = req.userId;
    let cd = await CDLogin.findCDById(cd_id);
    // console.log(cd);
    if (cd.length === 0) {
      res.send({
        message: "This User is not Authorised",
      });
    } else {
      let { id, subject } = req.body;
      let all_pinned_subject =
        await curriculumDeveloperFeatures.getPinnedSubjectsById(id);
      if (all_pinned_subject[0].pinned_subjects !== null) {
        let array = all_pinned_subject[0].pinned_subjects.split("#");

        if (array.length >= 3) {
          res.send({ error: "Only 3 Subject Can be Added" });
        }

        if (array.indexOf(subject) === -1) {
          let pinned_subjects =
            all_pinned_subject[0].pinned_subjects + "#" + subject;
          await curriculumDeveloperFeatures.addPinnedSubjects(
            pinned_subjects,
            id
          );
        }
      } else {
        await curriculumDeveloperFeatures.addPinnedSubjects(subject, id);
      }
      res.send({ message: "Subject Added Sucessufully" });
    }
  } catch (error) {
    console.log(error);
    res.send({ error: "Cannot Add Subject" });
  }
};

exports.CurriculumDeveloperLogin = async (req, res) => {
  try {
    let { email, password } = req.body;
    let ans = await CurriculumDeveloperLogin.findCDByEmail(email);
    if (ans.length === 0) {
      res.send({ message: "Wrong user selected or Invalid Credentials" });
    } else {
      if (ans[0].password === password) {
        let user = {
          id: ans[0]["id"],
          role: "CurriculumDeveloper",
          name: ans[0]["name"],
          email: email,
          department: ans[0]["department"],
        };
        console.log(user);
        const token = generateToken(user);
        res.send({
          message: "OTP sent",
          token: token,
          role: "CurriculumDeveloper",
        });
      } else {
        res.send({ error: "Invalid Credentials" });
      }
    }
  } catch (error) {
    res.status(500).send({ error: "Internal Server Error" });
  }
};
exports.getOTPEmailCheck = async (req, res) => {
  const { email, password } = req.body;
  let ans = await CurriculumDeveloperLogin.findCDByEmail(email);
  if (ans.length === 0) {
    res.send({ message: "Wrong user selected or Register First" });
  } else {
    if (ans[0].password === password) {
      let user = {
        id: ans[0]["id"],
        role: "CurriculumDeveloper",
        name: ans[0]["name"],
        email: email,
        department: ans[0]["department"],
      };
      console.log(user);
      const token = generateToken(user);
      res.send({
        message: "Login Successfully",
        token: token,
        role: "CurriculumDeveloper",
      });
    } else {
      res.send({ error: "Invalid Credentials" });
    }
  }
};
exports.getAllGuidelines = async (req, res, next) => {
  try {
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

exports.getAllRequirements = async (req, res, next) => {
  try {
    // console.log("requirements.....",req.details)
    // console.log("requirements.....",req)
    console.log("Requirements...", req.userId);
    let ans = await Requirements.getAllRequirements(req.userId);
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

exports.getAllCDsofDepartment = async (req, res) => {
  const department = req.params && req.params.department;
  if (!department) {
    return res.status(400).send({ err: "Department is missing" });
  }
  let allCDsofDept = await curriculumDeveloperFeatures.cdsAccToDept(department);
  res.status(200).send({ allCDsofDept });
};

// MONGO DB Requests
exports.createDocument = async (req, res) => {
  const { title, description, createdBy, subjectName } = req.body;
  if (!(title && description)) {
    return res.status(400).send({ error: "Input Fields Missing" });
  }

  try {
    const newDocument = new document({
      title,
      description,
      subjectName
    });

    const resp = await newDocument.save();

    const documentId = resp._id;

    const newSave = new save({
      documentId,
      createdBy,
    });

    const saveResp = await newSave.save();

    const previous_saveIds = resp.saveIds;
    previous_saveIds.push(saveResp._id);

    // Update saveId array
    await document.updateOne(
      { _id: resp._id },
      { $addToSet: { saveIds: previous_saveIds } }
    );

    res.status(200).send({ message: "Document Created Successfully" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.addNewSave = async (req, res) => {
  let cd_id = req.userId;
  let cd = await CDLogin.findCDById(cd_id);
  if (cd.length === 0) {
    res.send({
      message: "This User is not Authorised",
    });
  } else {
    const {
      previous_saveIds,
      previousSaveId,
      documentId,
      body,
      commitMessage,
      commitType,
      createdBy,
    } = req.body;
    const newSave = new save({
      previousSaveId,
      documentId,
      body,
      commitMessage,
      commitType,
      createdBy,
    });
    try {
      const save_resp = await newSave.save();
      previous_saveIds.push(save_resp._id);
      // Updating save id array
      const result = await document.updateOne(
        {
          _id: documentId,
        },
        {
          $addToSet: { saveIds: previous_saveIds },
        }
      );
      //
      res.status(200).send({ message: "Document Saved Successfully" });
    } catch (err) {
      res.status(500).send(err);
    }
  }
};


exports.DeleteSubject = async (req, res, next) => {
  try {
    let { subject_id } = req.body;
    await CurriculumContent.deleteSubject(subject_id);
    res.send({ message: "Course Deleted" });
  } catch (error) {
    console.log(error);
    res.send({ error: "Subject for Semester not found" });
  }
};

exports.getAllDocumentsBySubjectName = async (req, res, next) => {
  try {
    let { subjectName } = req.body
    await document.find({ subjectName: subjectName }).then((resp) => {
      res.send(resp)
    })
  }
  catch (error) {
    console.log(error)
  }
}

exports.approveCurriculum = async (req, res, next) => {
  try {
    let { subjectName } = req.body
    await document.updateOne({ subjectName: subjectName }, { status: "Approved" });
    res.send({ message: "Curriculum Forwarded to Admin Successfully" });
  } catch (error) {
    console.log(error);
    res.send({ error: "Curriculum Not Approved" });
  }
};

exports.rejectCurriculum = async (req, res, next) => {
  try {
    let { subjectName } = req.body
    await document.updateOne({ subjectName: subjectName }, { status: "Rejected" });
    res.send({ message: "Curriculum Retracted From Admin Successfully" });
  } catch (error) {
    console.log(error);
    res.send({ error: "Curriculum Not Rejected" });
  }
};

// get body of last save of a particular document
exports.GetLastSaveBody = async (req, res, next) => {
  try {

    const documentId = req.params && req.params.documentId;
    if (!documentId) {
      return res.status(400).send({ err: "Missing Document ID" });
    }
    let user_id = req.userId;
    let cd = await CDLogin.findCDById(user_id);
    let deptHead = await DeptHeadLogin.findDeptHeadById(user_id);
    if (cd.length === 0 && deptHead.length === 0) {
      res.send({
        message: "This User is not Authorised",
      });
    } else {
      document.findById(documentId).then((resp) => {
        let last_save_id = resp.saveIds[resp.saveIds.length - 1];
        save.findById(last_save_id).then((save_resp) => {
          if(save_resp)
          return res.status(200).send({ body: save_resp.body });
        else return res.status(200).send({ body: "No body found" });
        }); 
      });   

    }
  } catch (error) {
  }
};

// get commit history
exports.GetCommitsHistory = async (req, res, next) => {
  const documentId = req.params && req.params.documentId;
  if (!documentId) {
    return res.status(400).send({ err: "Missing Document ID" });
  }
  let cd_id = req.userId;
  let cd = await CDLogin.findCDById(cd_id);
  // console.log(cd);
  if (cd.length === 0) {
    res.send({
      message: "This User is not Authorised",
    });
  } else {
    document.findById(documentId).then(async (resp) => {
      let history = [];
      let saveIds = resp.saveIds;
      let c = 0;
      for (let i = 0; i < resp.saveIds.length; i++) {
        await save.findById(saveIds[i]).then(async (save_resp) => {
          let cd = await CDLogin.findCDById(save_resp["createdBy"]);
          let save_new = { cdname: cd[0]["name"], ...save_resp["_doc"] };
          history.push(save_new);
          c += 1;
        });
      }
      if (c === resp.saveIds.length) {
        res.send({ history });
      }
    });
  }
};

exports.getAllDocuments = async (req, res) => {
  document
    .find()
    .lean()
    .exec()
    .then(async (documents) => {
      let complete = [];
      for (let i = 0; i < documents.length; i++) {
        let save_creation_id = documents[i].saveIds[0];
        let last_modified_save_creation_id =
          documents[i].saveIds[documents[i].saveIds.length - 1];
        await save.findById(save_creation_id).then(async (save_resp) => {
          if (!save_resp) {
            console.error("Save document not found for ID:", save_creation_id);
            return; // Skip this iteration if save document is not found
          }

          let cd1, cd2, final;
          cd1 = await CDLogin.findCDById(save_resp["createdBy"]);

          await save
            .findById(last_modified_save_creation_id)
            .then(async (save_resp2) => {
              if (!save_resp2) {
                console.error("Save document not found for ID:", last_modified_save_creation_id);
                return; // Skip this iteration if save document is not found
              }

              try {
                cd2 = await CDLogin.findCDById(save_resp2["createdBy"]);
                if (!cd1[0] || !cd2[0]) {
                  throw new Error('CD not found');
                }
                final = {
                  creationCD: cd1[0]["name"],
                  lastModifiedCD: cd2[0]["name"],
                  ...documents[i],
                };
                complete.push(final);
              } catch (error) {
                console.error(error);
              }
            });
        });
      }
      console.log(complete)
      res.status(200).send({ complete });
    });
};


exports.getAllDocumentsForEditAccess = async (req, res) => {
  let cd_id = req.userId;
  let cd = await CDLogin.findCDById(cd_id);
  let { subject_name } = req.body;
  // console.log(cd);
  if (cd.length === 0) {
    res.send({
      message: "This User is not Authorised",
    });
  } else {
    document.find().then(async (documents) => {
      let complete = [];
      for (let i = 0; i < documents.length; i++) {
        console.log(documents[i]);
        if (documents[i]["subjectName"] === subject_name) {
          let save_creation_id = documents[i].saveIds[0];
          let last_modified_save_creation_id =
            documents[i].saveIds[documents[i].saveIds.length - 1];
          await save.findById(save_creation_id).then(async (save_resp) => {
            let cd1, cd2, final;
            cd1 = await CDLogin.findCDById(save_resp["createdBy"]);
            await save
              .findById(last_modified_save_creation_id)
              .then(async (save_resp2) => {
                cd2 = await CDLogin.findCDById(save_resp2["createdBy"]);
                final = {
                  creationCD: cd1[0]["name"],
                  lastModifiedCD: cd2[0]["name"],
                  ...documents[i],
                };
                complete.push(final._doc);
              });
          });
        }
      }
      //console.log(complete)
      res.status(200).send({ complete });
    });
  }
};

exports.addNewChat = async (req, res) => {
  const { userIds, isGroupChat } = req.body;
  const newChat = new Chat({
    userIds: userIds.sort(),
    isGroupChat,
  });
  Chat.find({ userIds: userIds.sort() }).then((resp) => {
    if (resp.length === 0) {
      newChat.save().then(() => {
        res.status(200).send({ message: "Chat saved successfully" });
      });
    } else {
      res.status(200).send({ message: "Chat already created" });
    }
  });
};

// get all chats of a particular user
exports.fetchChatsForUser = async (req, res) => {
  Chat.find({ userIds: { $elemMatch: { $eq: req.userId } } }).then((chats) => {
    res.send({ chats });
  });
};

// adding a message
exports.addNewMessage = async (req, res) => {
  const { chatId, text, sender, receiver, previousMessageIds } = req.body;
  const newMessage = new Message({
    chatId,
    text,
    sender,
    receiver,
  });
  newMessage.save().then((save_resp) => {
    previousMessageIds.push(save_resp._id);
    Chat.updateOne(
      {
        _id: chatId,
      },
      {
        $addToSet: {
          messageIds: previousMessageIds,
          lastMessageTime: save_resp.createdAt,
          lastMessageText: text,
        },
      },
      function (err, result) {
        if (err) {
          res.send(err);
        } else {
          res.status(200).send({ message: "Chat Added Successfully" });
        }
      }
    );
  });
};
exports.getNotificationsByUserId = async (req, res, next) => {
  try {
    let user_id = req.userId;
    let notifications =
      await CurriculumDeveloperNotification.getNotificationsByCDId(user_id);
    res.send({ notifications });
    //console.log(notifications);
  } catch (error) {
    console.log(error);
  }
};
exports.setNotificationSeen = async (req, res, next) => {
  try {
    let { user_id, user_token } = req.body;
    await CurriculumDeveloperNotification.setNotificationSeen(user_id);
    res.send({ message: "Notification seen status updated" });
    console.log("Hello...");
  } catch (error) {
    console.log(error);
  }
};

exports.deleteNotification = async (req, res, next) => {
  try {
    const { user_id, guideline_id } = req.body;
    await CurriculumDeveloperNotification.deleteNotification(
      user_id,
      guideline_id
    );
    res.send({ message: "Notification deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).send({ error: "Internal server error" });
  }
};

exports.GetSubjectsBySemester = async (req, res, next) => {
  try {
    let sem = req.body.semester;

    let ans = await curriculumDeveloperFeatures.getSubBySem(sem);
    try {
      let subjects = [];
      for (let i = 0; i < ans.length; i++) {
        let n = {
          subject_id: ans[i].subject_id,
          name: ans[i].name,
          department: ans[i].department,
          list_resource_id: ans[i].list_resource_id,
          subject_code: ans[i].subject_code,
        };
        subjects.push(n);
      }
      res.send({ subjects });
    } catch (error) {
      console.log(error);
    }
  } catch (error) {
    console.log(error);
    res.send({ error: "Subjects Not Found" });
  }
};

exports.getAllSubjects = async (req, res, next) => {
  try {
    let subjects = await curriculumDeveloperFeatures.getAllSubjectNames();
    res.send({ subjects });
  } catch (error) {
    console.log(error);
  }
};

exports.GetBooksBySubject = async (req, res, next) => {
  try {
    let subject_id = req.body.subject_id;

    let ans = await curriculumDeveloperFeatures.getBookBySub(subject_id);
    try {
      let books = [];
      for (let i = 0; i < ans.length; i++) {
        let n = {
          id: ans[i].id,
          code:ans[i].subject_id,
          name: ans[i].book_name,
          author: ans[i].author,
          rating: ans[i].rating,
          creation_date: ans[i].creation_date,
          book_url: ans[i].book_url,
        };
        books.push(n);
      }
      res.send({ books });
    } catch (error) {
      console.log(error);
    }
  } catch (error) {
    console.log(error);
    res.send({ error: "Books Not Found" });
  }
};

exports.UploadResource = async (req, res, next) => {
  try {
    let { id,subject_id, book_name, author, rating, url } = req.body;
    await curriculumDeveloperFeatures.uploadResource(
      id, 
      subject_id,
      book_name,
      author,
      rating,
      url
    );
    res.status(200).send({ message: "Resource Added Successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ error: "Cannot Add Resource" });
  }
}

exports.getSemesterSubjects = async (req, res, next) => {
  try {
    let sem_num = req.body.semester;
    let cd = await CDLogin.findCDById(req.userId);
    let deptHead = await DeptHeadLogin.findDeptHeadById(req.userId);
    let dept = cd.length > 0 ? cd[0].department : deptHead[0].department;
    let ans = await CurriculumContent.getSemesterSubject(sem_num, dept);
    console.log(ans);
    try {
      let subjects = [];
      for (let i = 0; i < ans.length; i++) {
        let n = {
          subject_id: ans[i].subject_id,
          name: ans[i].name,
          department: ans[i].department,
          subject_code: ans[i].subject_code,
          semester: ans[i].semester,
          type: ans[i].type,
          learning: ans[i].learning,
          tutorial: ans[i].tutorial,
          practical: ans[i].practical,
          credits: ans[i].credits,
          document_id: ans[i].document_id,
        };
        subjects.push(n);
      }
      res.send({ subjects });
    } catch (error) {
      console.log(error);
    }
  } catch (error) {
    console.log(error);
    res.send({ error: "Subject for Semester not found" });
  }
};

exports.updateSubjects = async (req, res, next) => {
  try {
    let subjects = req.body.subjects;
    let deptHead = await DeptHeadLogin.findDeptHeadById(req.body.deptHeadId);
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
            deptHead.department,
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
