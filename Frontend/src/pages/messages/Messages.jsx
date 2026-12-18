import React, { useState, useEffect, useContext, useRef } from "react";
import {
  Card,
  Form,
  Button,
  ListGroup,
  Row,
  Col,
  Badge,
  InputGroup,
  Dropdown,
  Modal,
} from "react-bootstrap";
import { UserContext } from "../../context/UserContext";
import {
  FaPaperPlane,
  FaTrash,
  FaReply,
  FaPaperclip,
  FaSmile,
  FaMicrophone,
  FaPlay,
  FaPause,
  FaVideo,
  FaStop,
  FaSearch,
  FaCircle,
  FaThumbtack,
  FaRegThumbsUp,
  FaRegLaughSquint,
  FaRegSadTear,
  FaRegAngry,
  FaUsers,
  FaPlus,
  FaUserEdit,
} from "react-icons/fa";
import Swal from "sweetalert2";
import Picker from "emoji-picker-react";

const Messages = () => {
  const {
    user,
    users,
    messages,
    groups,
    addMessage,
    updateMessage,
    deleteMessage,
    addGroup,
    updateGroup,
    deleteGroup,
  } = useContext(UserContext);

  const [messageText, setMessageText] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [replyTo, setReplyTo] = useState(null);
  const [searchUser, setSearchUser] = useState("");
  const [searchMessage, setSearchMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [playingAudio, setPlayingAudio] = useState(null);
  const [isVideoRecording, setIsVideoRecording] = useState(false);
  const [videoRecorder, setVideoRecorder] = useState(null);
  const [editingMessage, setEditingMessage] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [messageToDelete, setMessageToDelete] = useState(null);
  const [pinnedMessages, setPinnedMessages] = useState([]);
  const [showReactions, setShowReactions] = useState(null);
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [selectedUsersForGroup, setSelectedUsersForGroup] = useState([]);
  const [editingGroup, setEditingGroup] = useState(null);
  const [showDeleteGroupModal, setShowDeleteGroupModal] = useState(false);
  const [groupToDelete, setGroupToDelete] = useState(null);

  const messagesEndRef = useRef(null);
  const messageListRef = useRef(null);
  let typingTimeout;

  const filteredUsers = users.filter(
    (u) =>
      u.id !== user.id &&
      u.name.toLowerCase().includes(searchUser.toLowerCase())
  );

  const userMessages = messages
    .filter((m) => {
      if (selectedUser?.isGroup) {
        return m.groupId === selectedUser.id;
      } else {
        return (
          (m.senderId === user.id && m.receiverId === selectedUser?.id) ||
          (m.receiverId === user.id && m.senderId === selectedUser?.id)
        );
      }
    })
    .filter((m) => m.text.toLowerCase().includes(searchMessage.toLowerCase()));

  const unreadMessages = messages.filter(
    (m) => m.receiverId === user.id && !m.read
  );

  const categorizeAttachments = (attachments) => {
    return {
      images: attachments.filter((a) => a.type.startsWith("image")),
      videos: attachments.filter((a) => a.type.startsWith("video")),
      audios: attachments.filter((a) => a.type.startsWith("audio")),
      others: attachments.filter(
        (a) =>
          !a.type.startsWith("image") &&
          !a.type.startsWith("video") &&
          !a.type.startsWith("audio")
      ),
    };
  };

  const handleSendMessage = () => {
    if (!messageText.trim() && attachments.length === 0) return;
    if (!selectedUser) return;

    const newMessage = {
      id: Date.now(),
      senderId: user.id,
      senderName: user.name,
      receiverId: selectedUser.isGroup ? null : selectedUser.id,
      receiverName: selectedUser.isGroup ? null : selectedUser.name,
      groupId: selectedUser.isGroup ? selectedUser.id : null,
      groupName: selectedUser.isGroup ? selectedUser.name : null,
      text: messageText,
      timestamp: new Date().toISOString(),
      read: false,
      replyTo: replyTo?.id || null,
      attachments,
      reactions: [],
      isPinned: false,
    };

    addMessage(newMessage);
    setMessageText("");
    setReplyTo(null);
    setAttachments([]);
    setShowEmojiPicker(false);

    Swal.fire({
      toast: true,
      position: "top-end",
      icon: "success",
      title: "تم إرسال الرسالة",
      showConfirmButton: false,
      timer: 1500,
    });
  };

  const handleEditMessage = () => {
    if (!editingMessage) return;

    const updatedMessage = {
      ...editingMessage,
      text: messageText,
      attachments,
      isEdited: true,
    };

    updateMessage(updatedMessage);
    setEditingMessage(null);
    setMessageText("");
    setAttachments([]);
  };

  const handleDeleteMessage = (messageId) => {
    deleteMessage(messageId);
    setShowDeleteModal(false);
  };

  const handlePinMessage = (messageId) => {
    const message = messages.find((m) => m.id === messageId);
    if (message) {
      const updatedMessage = { ...message, isPinned: !message.isPinned };
      updateMessage(updatedMessage);

      if (updatedMessage.isPinned) {
        setPinnedMessages((prev) => [...prev, updatedMessage]);
      } else {
        setPinnedMessages((prev) => prev.filter((m) => m.id !== messageId));
      }
    }
  };

  const handleAddReaction = (messageId, reaction) => {
    const message = messages.find((m) => m.id === messageId);
    if (message) {
      const existingReaction = message.reactions.find(
        (r) => r.userId === user.id
      );

      let updatedReactions;
      if (existingReaction) {
        if (existingReaction.type === reaction) {
          updatedReactions = message.reactions.filter(
            (r) => r.userId !== user.id
          );
        } else {
          updatedReactions = message.reactions.map((r) =>
            r.userId === user.id ? { ...r, type: reaction } : r
          );
        }
      } else {
        updatedReactions = [
          ...message.reactions,
          { userId: user.id, userName: user.name, type: reaction },
        ];
      }

      const updatedMessage = {
        ...message,
        reactions: updatedReactions,
      };
      updateMessage(updatedMessage);
    }
    setShowReactions(null);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      editingMessage ? handleEditMessage() : handleSendMessage();
    }
  };

  const handleTyping = () => {
    setIsTyping(true);
    clearTimeout(typingTimeout);
    typingTimeout = setTimeout(() => setIsTyping(false), 1500);
  };

  const handleEmojiClick = (emojiData) =>
    setMessageText((prev) => prev + emojiData.emoji);

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    const newAttachments = files.map((file) => ({
      id: Date.now() + Math.random(),
      name: file.name,
      type: file.type,
      url: URL.createObjectURL(file),
    }));
    setAttachments((prev) => [...prev, ...newAttachments]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    handleFileUpload({ target: { files: e.dataTransfer.files } });
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks = [];

      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        setAttachments((prev) => [
          ...prev,
          {
            id: Date.now(),
            name: `voice-${Date.now()}.webm`,
            type: "audio/webm",
            url,
          },
        ]);
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
    } catch (err) {
      console.error("Recording error:", err);
    }
  };

  const stopRecording = () => {
    mediaRecorder?.stop();
    setIsRecording(false);
  };

  const startVideoRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      const recorder = new MediaRecorder(stream);
      const chunks = [];

      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "video/webm" });
        const url = URL.createObjectURL(blob);
        setAttachments((prev) => [
          ...prev,
          {
            id: Date.now(),
            name: `video-${Date.now()}.webm`,
            type: "video/webm",
            url,
          },
        ]);
      };

      recorder.start();
      setVideoRecorder(recorder);
      setIsVideoRecording(true);
    } catch (err) {
      console.error("Video recording error:", err);
    }
  };

  const stopVideoRecording = () => {
    videoRecorder?.stop();
    setIsVideoRecording(false);
  };

  const toggleAudio = (url) => {
    if (playingAudio) {
      playingAudio.pause();
      setPlayingAudio(null);
    } else {
      const audio = new Audio(url);
      audio.play();
      setPlayingAudio(audio);
      audio.onended = () => setPlayingAudio(null);
    }
  };

  const handleDoubleClick = (message) => {
    if (message.senderId !== user.id) {
      setReplyTo(message);
    }
  };

  const handleSwipe = (e, message) => {
    const touch = e.touches[0];
    const startX = touch.clientX;
    const threshold = 50;

    const handleTouchMove = (moveEvent) => {
      const moveX = moveEvent.touches[0].clientX;
      if (startX - moveX > threshold && message.senderId !== user.id) {
        setReplyTo(message);
        document.removeEventListener("touchmove", handleTouchMove);
      }
    };

    document.addEventListener("touchmove", handleTouchMove);
    document.addEventListener(
      "touchend",
      () => {
        document.removeEventListener("touchmove", handleTouchMove);
      },
      { once: true }
    );
  };

  const isUserOnline = (userId) => {
    return Math.random() > 0.3;
  };

  const renderMessageStatus = (message) => {
    if (message.senderId === user.id) {
      if (message.read) {
        return <small className="text-muted ms-2">✓✓</small>;
      } else {
        return <small className="text-muted ms-2">✓</small>;
      }
    }
    return null;
  };

  // Group Management Functions
  const handleToggleUserForGroup = (id) => {
    setSelectedUsersForGroup((prev) =>
      prev.includes(id) ? prev.filter((uid) => uid !== id) : [...prev, id]
    );
  };

  const handleCreateGroup = () => {
    if (!groupName.trim()) return;

    const newGroup = {
      id: Date.now(),
      name: groupName,
      members: [user.id, ...selectedUsersForGroup],
      adminId: user.id,
    };

    addGroup(newGroup);
    setGroupName("");
    setSelectedUsersForGroup([]);
    setShowGroupModal(false);
  };

  const handleEditGroup = () => {
    if (!editingGroup || !groupName.trim()) return;

    const updatedGroup = {
      ...editingGroup,
      name: groupName,
      members: [user.id, ...selectedUsersForGroup],
    };

    updateGroup(updatedGroup);
    setEditingGroup(null);
    setGroupName("");
    setSelectedUsersForGroup([]);
    setShowGroupModal(false);
  };

  const handleDeleteGroup = () => {
    deleteGroup(groupToDelete);
    setShowDeleteGroupModal(false);
    if (selectedUser?.id === groupToDelete) {
      setSelectedUser(null);
    }
  };

  const openEditGroupModal = (group) => {
    setEditingGroup(group);
    setGroupName(group.name);
    setSelectedUsersForGroup(group.members.filter((id) => id !== user.id));
    setShowGroupModal(true);
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [userMessages]);

  useEffect(() => {
    if (selectedUser) {
      const pinned = messages.filter(
        (m) =>
          (selectedUser.isGroup
            ? m.groupId === selectedUser.id
            : (m.senderId === user.id && m.receiverId === selectedUser.id) ||
              (m.receiverId === user.id && m.senderId === selectedUser.id)) &&
          m.isPinned
      );
      setPinnedMessages(pinned);
    }
  }, [selectedUser, messages]);

  return (
    <Row
      className="g-3"
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
    >
      <Col md={4}>
        <Card>
          <Card.Header className="bg-primary text-white d-flex justify-content-between align-items-center">
            <span>المستخدمون والجروبات</span>
            <div className="d-flex">
              <Form.Control
                type="text"
                placeholder="بحث..."
                value={searchUser}
                onChange={(e) => setSearchUser(e.target.value)}
                size="sm"
                style={{ width: "150px" }}
              />
              {user.role === "admin" && (
                <Button
                  variant="light"
                  size="sm"
                  className="ms-2"
                  onClick={() => {
                    setEditingGroup(null);
                    setGroupName("");
                    setSelectedUsersForGroup([]);
                    setShowGroupModal(true);
                  }}
                >
                  <FaPlus />
                </Button>
              )}
            </div>
          </Card.Header>
          <Card.Body className="p-0">
            <ListGroup variant="flush">
              <ListGroup.Item className="fw-bold">المستخدمون</ListGroup.Item>
              {filteredUsers.map((u) => (
                <ListGroup.Item
                  key={u.id}
                  action
                  active={selectedUser?.id === u.id && !selectedUser?.isGroup}
                  onClick={() => setSelectedUser(u)}
                  className="d-flex justify-content-between align-items-center"
                >
                  <div className="d-flex align-items-center">
                    <div className="position-relative me-2">
                      {isUserOnline(u.id) && (
                        <FaCircle
                          className="text-success"
                          style={{
                            position: "absolute",
                            bottom: 0,
                            right: 0,
                            fontSize: "0.7rem",
                          }}
                        />
                      )}
                    </div>
                    <div>
                      {u.name}
                      <small className="d-block text-muted">
                        {u.role === "admin"
                          ? "مدير"
                          : u.role === "teacher"
                          ? "مدرس"
                          : u.role === "student"
                          ? "طالب"
                          : "ولي أمر"}
                      </small>
                    </div>
                  </div>
                  {unreadMessages.some((m) => m.senderId === u.id) && (
                    <Badge bg="danger">جديد</Badge>
                  )}
                </ListGroup.Item>
              ))}

              <ListGroup.Item className="fw-bold mt-3">الجروبات</ListGroup.Item>
              {groups
                .filter((g) => g.members.includes(user.id))
                .map((group) => (
                  <ListGroup.Item
                    key={group.id}
                    action
                    active={
                      selectedUser?.id === group.id && selectedUser?.isGroup
                    }
                    onClick={() => setSelectedUser({ ...group, isGroup: true })}
                    className="d-flex justify-content-between align-items-center"
                  >
                    <div>
                      <FaUsers className="me-2" />
                      {group.name}
                      <small className="d-block text-muted">
                        الأعضاء: {group.members.length}
                      </small>
                    </div>
                    {user.role === "admin" && group.adminId === user.id && (
                      <div>
                        <Button
                          variant="link"
                          size="sm"
                          className="text-primary p-0 me-1"
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditGroupModal(group);
                          }}
                        >
                          <FaUserEdit />
                        </Button>
                        <Button
                          variant="link"
                          size="sm"
                          className="text-danger p-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            setGroupToDelete(group.id);
                            setShowDeleteGroupModal(true);
                          }}
                        >
                          <FaTrash />
                        </Button>
                      </div>
                    )}
                  </ListGroup.Item>
                ))}
            </ListGroup>
          </Card.Body>
        </Card>
      </Col>

      <Col md={8}>
        <Card className="h-100">
          {selectedUser ? (
            <>
              <Card.Header className="bg-light d-flex justify-content-between align-items-center">
                <div>
                  {selectedUser.isGroup ? (
                    <>
                      <FaUsers className="me-2" />
                      جروب: {selectedUser.name}
                      <small className="text-muted ms-2">
                        (الأعضاء: {selectedUser.members.length})
                      </small>
                    </>
                  ) : (
                    <>
                      محادثة مع {selectedUser.name}
                      {isUserOnline(selectedUser.id) ? (
                        <small className="text-success ms-2">(متصل)</small>
                      ) : (
                        <small className="text-muted ms-2">(غير متصل)</small>
                      )}
                    </>
                  )}
                </div>
                <Form.Control
                  type="text"
                  placeholder="بحث في الرسائل..."
                  value={searchMessage}
                  onChange={(e) => setSearchMessage(e.target.value)}
                  size="sm"
                  style={{ width: "200px" }}
                />
              </Card.Header>
              <Card.Body
                style={{ height: "400px", overflowY: "auto" }}
                ref={messageListRef}
              >
                {pinnedMessages.length > 0 && (
                  <div className="mb-3">
                    <h6 className="text-muted">
                      <FaThumbtack className="me-2" /> الرسائل المثبتة
                    </h6>
                    {pinnedMessages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`mb-2 p-2 bg-warning bg-opacity-10 rounded ${
                          msg.senderId === user.id ? "text-end" : "text-start"
                        }`}
                      >
                        <div className="d-flex justify-content-between align-items-center">
                          <small className="text-muted">
                            {msg.senderId === user.id ? "أنت" : msg.senderName}
                          </small>
                          <Button
                            variant="link"
                            size="sm"
                            className="p-0"
                            onClick={() => handlePinMessage(msg.id)}
                            title="إلغاء التثبيت"
                          >
                            <FaThumbtack />
                          </Button>
                        </div>
                        <div>{msg.text}</div>
                        <small className="text-muted">
                          {new Date(msg.timestamp).toLocaleTimeString()}
                        </small>
                      </div>
                    ))}
                  </div>
                )}

                {userMessages.length === 0 ? (
                  <div className="text-center text-muted my-5">
                    لا توجد رسائل متبادلة
                  </div>
                ) : (
                  userMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`mb-3 d-flex ${
                        msg.senderId === user.id
                          ? "justify-content-end"
                          : "justify-content-start"
                      }`}
                      onDoubleClick={() => handleDoubleClick(msg)}
                      onTouchStart={(e) => handleSwipe(e, msg)}
                    >
                      <div
                        className={`p-3 rounded position-relative ${
                          msg.senderId === user.id
                            ? "bg-primary text-white"
                            : "bg-light"
                        }`}
                        style={{ maxWidth: "75%" }}
                      >
                        <Dropdown className="position-absolute top-0 end-0">
                          <Dropdown.Toggle
                            variant="link"
                            size="sm"
                            className={`p-0 m-1 ${
                              msg.senderId === user.id
                                ? "text-white"
                                : "text-muted"
                            }`}
                          />
                          <Dropdown.Menu>
                            {msg.senderId === user.id && (
                              <>
                                <Dropdown.Item
                                  onClick={() => {
                                    setEditingMessage(msg);
                                    setMessageText(msg.text);
                                    setAttachments(msg.attachments || []);
                                  }}
                                >
                                  تعديل
                                </Dropdown.Item>
                                <Dropdown.Item
                                  onClick={() => {
                                    setMessageToDelete(msg.id);
                                    setShowDeleteModal(true);
                                  }}
                                >
                                  حذف
                                </Dropdown.Item>
                              </>
                            )}
                            <Dropdown.Item
                              onClick={() => handlePinMessage(msg.id)}
                            >
                              {msg.isPinned ? "إلغاء التثبيت" : "تثبيت الرسالة"}
                            </Dropdown.Item>
                            <Dropdown.Item
                              onClick={() => setReplyTo(msg)}
                              disabled={msg.senderId === user.id}
                            >
                              رد
                            </Dropdown.Item>
                            <Dropdown.Item
                              onClick={() => setShowReactions(msg.id)}
                            >
                              تفاعل
                            </Dropdown.Item>
                          </Dropdown.Menu>
                        </Dropdown>

                        {msg.replyTo && (
                          <div className="mb-2 p-2 bg-dark bg-opacity-10 rounded">
                            <small>
                              <strong>رد على: </strong>
                              {messages.find((m) => m.id === msg.replyTo)
                                ?.text || "رسالة محذوفة"}
                            </small>
                          </div>
                        )}
                        <div>{msg.text}</div>
                        {msg.attachments?.length > 0 && (
                          <div className="mt-2">
                            {categorizeAttachments(msg.attachments).images.map(
                              (file, i) => (
                                <div key={i}>
                                  <img
                                    src={file.url}
                                    alt={file.name}
                                    style={{ maxWidth: "100%" }}
                                  />
                                </div>
                              )
                            )}
                            {categorizeAttachments(msg.attachments).videos.map(
                              (file, i) => (
                                <div key={i}>
                                  <video
                                    src={file.url}
                                    controls
                                    style={{ maxWidth: "100%" }}
                                  />
                                </div>
                              )
                            )}
                            {categorizeAttachments(msg.attachments).audios.map(
                              (file, i) => (
                                <div key={i}>
                                  <Button
                                    variant="link"
                                    size="sm"
                                    onClick={() => toggleAudio(file.url)}
                                  >
                                    {playingAudio?.src === file.url ? (
                                      <FaPause />
                                    ) : (
                                      <FaPlay />
                                    )}{" "}
                                    {file.name}
                                  </Button>
                                </div>
                              )
                            )}
                            {categorizeAttachments(msg.attachments).others.map(
                              (file, i) => (
                                <div key={i}>
                                  <a
                                    href={file.url}
                                    download={file.name}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    📎 {file.name}
                                  </a>
                                </div>
                              )
                            )}
                          </div>
                        )}
                        <div className="d-flex justify-content-between align-items-center mt-2">
                          <div>
                            <small className="text-muted">
                              {new Date(msg.timestamp).toLocaleTimeString()}
                              {msg.isEdited && (
                                <span className="ms-1">(تم التعديل)</span>
                              )}
                              {renderMessageStatus(msg)}
                            </small>
                          </div>
                          <div>
                            {msg.reactions?.length > 0 && (
                              <div className="d-flex">
                                {msg.reactions.map((reaction, i) => (
                                  <span
                                    key={i}
                                    className="ms-1"
                                    title={reaction.userName}
                                  >
                                    {reaction.type === "like" && (
                                      <FaRegThumbsUp />
                                    )}
                                    {reaction.type === "laugh" && (
                                      <FaRegLaughSquint />
                                    )}
                                    {reaction.type === "sad" && (
                                      <FaRegSadTear />
                                    )}
                                    {reaction.type === "angry" && (
                                      <FaRegAngry />
                                    )}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        {showReactions === msg.id && (
                          <div
                            className="bg-white p-2 rounded shadow"
                            style={{
                              position: "absolute",
                              bottom: "100%",
                              left: msg.senderId === user.id ? "auto" : 0,
                              right: msg.senderId === user.id ? 0 : "auto",
                              zIndex: 10,
                            }}
                          >
                            <Button
                              variant="light"
                              size="sm"
                              className="me-1"
                              onClick={() => handleAddReaction(msg.id, "like")}
                            >
                              <FaRegThumbsUp />
                            </Button>
                            <Button
                              variant="light"
                              size="sm"
                              className="me-1"
                              onClick={() => handleAddReaction(msg.id, "laugh")}
                            >
                              <FaRegLaughSquint />
                            </Button>
                            <Button
                              variant="light"
                              size="sm"
                              className="me-1"
                              onClick={() => handleAddReaction(msg.id, "sad")}
                            >
                              <FaRegSadTear />
                            </Button>
                            <Button
                              variant="light"
                              size="sm"
                              onClick={() => handleAddReaction(msg.id, "angry")}
                            >
                              <FaRegAngry />
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </Card.Body>
              <Card.Footer>
                {isTyping && (
                  <small className="text-muted">
                    {selectedUser.name} يكتب...
                  </small>
                )}
                {replyTo && (
                  <div className="mb-2 p-2 bg-light rounded">
                    <div className="d-flex justify-content-between align-items-center">
                      <small>
                        <strong>رد على: </strong>
                        {replyTo.text}
                      </small>
                      <Button
                        variant="link"
                        size="sm"
                        className="p-0 text-danger"
                        onClick={() => setReplyTo(null)}
                      >
                        <FaTrash />
                      </Button>
                    </div>
                  </div>
                )}
                <Form.Group className="mb-2">
                  <InputGroup>
                    <Form.Control
                      as="textarea"
                      rows={2}
                      value={messageText}
                      onChange={(e) => {
                        setMessageText(e.target.value);
                        handleTyping();
                      }}
                      onKeyPress={handleKeyPress}
                      placeholder={
                        editingMessage
                          ? "قم بتعديل رسالتك..."
                          : "اكتب رسالتك هنا..."
                      }
                    />
                    <Button
                      variant="light"
                      onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                    >
                      <FaSmile />
                    </Button>
                    <Form.Label className="btn btn-light mb-0">
                      <FaPaperclip />
                      <Form.Control
                        type="file"
                        hidden
                        multiple
                        onChange={handleFileUpload}
                      />
                    </Form.Label>
                    <Button
                      variant={isRecording ? "danger" : "secondary"}
                      onClick={isRecording ? stopRecording : startRecording}
                    >
                      <FaMicrophone />
                    </Button>
                    <Button
                      variant={isVideoRecording ? "danger" : "info"}
                      onClick={
                        isVideoRecording
                          ? stopVideoRecording
                          : startVideoRecording
                      }
                    >
                      {isVideoRecording ? <FaStop /> : <FaVideo />}
                    </Button>
                  </InputGroup>
                  {showEmojiPicker && (
                    <Picker onEmojiClick={handleEmojiClick} />
                  )}
                  {attachments.length > 0 && (
                    <div className="mt-2">
                      {attachments.map((file) => (
                        <div
                          key={file.id}
                          className="d-flex align-items-center justify-content-between small text-muted"
                        >
                          {file.type.startsWith("audio") ? (
                            <>
                              🎤 {file.name}
                              <Button
                                variant="link"
                                size="sm"
                                onClick={() => toggleAudio(file.url)}
                              >
                                {playingAudio?.src === file.url ? (
                                  <FaPause />
                                ) : (
                                  <FaPlay />
                                )}
                              </Button>
                            </>
                          ) : file.type.startsWith("video") ? (
                            <>
                              🎥 {file.name}
                              <video
                                src={file.url}
                                controls
                                style={{ maxWidth: "150px" }}
                              />
                            </>
                          ) : file.type.startsWith("image") ? (
                            <>
                              🖼️ {file.name}
                              <img
                                src={file.url}
                                alt={file.name}
                                style={{ maxWidth: "150px" }}
                              />
                            </>
                          ) : (
                            <>📎 {file.name}</>
                          )}
                          <Button
                            variant="link"
                            size="sm"
                            className="text-danger p-0"
                            onClick={() =>
                              setAttachments((prev) =>
                                prev.filter((a) => a.id !== file.id)
                              )
                            }
                          >
                            <FaTrash size={12} />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </Form.Group>
                <Button
                  variant="primary"
                  onClick={
                    editingMessage ? handleEditMessage : handleSendMessage
                  }
                >
                  <FaPaperPlane className="me-2" />{" "}
                  {editingMessage ? "تحديث" : "إرسال"}
                </Button>
                {editingMessage && (
                  <Button
                    variant="secondary"
                    className="ms-2"
                    onClick={() => {
                      setEditingMessage(null);
                      setMessageText("");
                      setAttachments([]);
                    }}
                  >
                    إلغاء
                  </Button>
                )}
              </Card.Footer>
            </>
          ) : (
            <Card.Body className="text-center text-muted my-5">
              <h5>اختر مستخدمًا أو جروبًا لبدء المحادثة</h5>
            </Card.Body>
          )}
        </Card>
      </Col>

      {/* Modal لحذف الرسالة */}
      <Modal
        show={showDeleteModal}
        onHide={() => setShowDeleteModal(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>تأكيد الحذف</Modal.Title>
        </Modal.Header>
        <Modal.Body>هل أنت متأكد أنك تريد حذف هذه الرسالة؟</Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            إلغاء
          </Button>
          <Button
            variant="danger"
            onClick={() => handleDeleteMessage(messageToDelete)}
          >
            حذف
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Modal لإدارة الجروبات */}
      <Modal
        show={showGroupModal}
        onHide={() => {
          setShowGroupModal(false);
          setEditingGroup(null);
        }}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>
            {editingGroup ? "تعديل الجروب" : "إنشاء جروب جديد"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group>
            <Form.Label>اسم الجروب</Form.Label>
            <Form.Control
              type="text"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
            />
          </Form.Group>

          <Form.Group className="mt-3">
            <Form.Label>اختر الأعضاء</Form.Label>
            <ListGroup>
              {users
                .filter((u) => u.id !== user.id)
                .map((u) => (
                  <ListGroup.Item
                    key={u.id}
                    action
                    onClick={() => handleToggleUserForGroup(u.id)}
                    active={selectedUsersForGroup.includes(u.id)}
                  >
                    {u.name} ({u.role})
                  </ListGroup.Item>
                ))}
            </ListGroup>
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => {
              setShowGroupModal(false);
              setEditingGroup(null);
            }}
          >
            إلغاء
          </Button>
          <Button
            variant="primary"
            onClick={editingGroup ? handleEditGroup : handleCreateGroup}
          >
            {editingGroup ? "تحديث الجروب" : "إنشاء الجروب"}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Modal لحذف الجروب */}
      <Modal
        show={showDeleteGroupModal}
        onHide={() => setShowDeleteGroupModal(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>تأكيد حذف الجروب</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          هل أنت متأكد أنك تريد حذف هذا الجروب؟ سيتم حذف جميع الرسائل المرتبطة
          به.
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setShowDeleteGroupModal(false)}
          >
            إلغاء
          </Button>
          <Button variant="danger" onClick={handleDeleteGroup}>
            حذف الجروب
          </Button>
        </Modal.Footer>
      </Modal>
    </Row>
  );
};

export default Messages;
