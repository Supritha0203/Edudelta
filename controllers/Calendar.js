const { mongoURI } = require("../config/configKeys");
const Calendar = require("../models/calendar");

exports.getAllMeetings = async (req, res) => {
  const groupId = req.params && req.params.groupId;
  if (!groupId) {
    return res.status(400).send({ error: "Missing Group Id" });
  }
  try {
    const meetings = await Calendar.find({ groupId: groupId }).exec();
    return res.send(meetings);
  } catch (error) {
    console.error("Error fetching meetings:", error);
    return res.status(500).send({ error: "An error occurred while fetching meetings" });
  }
};


exports.AddMeeting = async (req, res) => {
  const {
    title,
    description,
    location,
    startTime,
    endTime,
    createdBy,
    groupId,
  } = req.body;
  const newMeeting = new Calendar({
    title: title,
    description: description,
    location: location,
    startTime: startTime,
    endTime: endTime,
    createdBy: createdBy,
    groupId: groupId,
  });
  try {
    newMeeting.save();
    res.send({ message: "Meeting Saved" });
  } catch (error) {
    console.log(error);
  }
};

exports.UpdateMeeting = async (req, res) => {
  const {
    id,
    title,
    description,
    location,
    startTime,
    endTime,
    createdBy,
    groupId,
  } = req.body;
  try {
    const meeting = await Calendar.findById(id).exec();
    if (meeting) {
      meeting.title = title;
      meeting.description = description;
      meeting.location = location;
      meeting.startTime = startTime;
      meeting.endTime = endTime;
      meeting.createdBy = createdBy;
      meeting.groupId = groupId;
      await meeting.save();
      return res.send({ message: "Updated Successfully" });
    } else {
      return res.status(404).send({ error: "No Meeting Found" });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).send({ error: "Unable To Update" });
  }
};


exports.DeleteMeeting = async (req, res) => {
  let { id } = req.body;
  try {
    await Calendar.deleteOne({ _id: id }).exec();
    return res.send({ message: "Deleted Successfully" });
  } catch (error) {
    console.log(error);
    return res.status(500).send({ error: "Unable To Delete" });
  }
};

