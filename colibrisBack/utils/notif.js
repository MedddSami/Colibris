// Function to send notification to a specific user
const sendNotificationToUser = (userId, message, connectedUsers, io) => {
  const socketId = connectedUsers[userId];
  if (socketId) {
    io.to(socketId).emit("notification", { message });
    console.log(`Sent notification to user ${userId}`);
  } else {
    console.log(`User ${userId} is not connected`);
  }
};

module.exports = sendNotificationToUser;
