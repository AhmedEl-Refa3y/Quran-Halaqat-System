import React, { createContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

export const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [halaqat, setHalaqat] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [memorization, setMemorization] = useState([]);
  const [messages, setMessages] = useState([]);
  const [groups, setGroups] = useState([]);
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    const initializeData = () => {
      const loadData = (key, defaultValue) => {
        const data = localStorage.getItem(key);
        const parsed = data ? JSON.parse(data) : defaultValue;
        localStorage.setItem(key, JSON.stringify(parsed));
        return parsed;
      };

      const storedUsers = localStorage.getItem("users");
      if (!storedUsers) {
        const initialUsers = [
          {
            id: 1,
            name: "مدير النظام",
            email: "admin@halqa.com",
            password: "password123",
            role: "admin",
            phone: "0512345678",
            joinDate: new Date().toISOString().split("T")[0],
          },
        ];
        localStorage.setItem("users", JSON.stringify(initialUsers));
        setUsers(initialUsers);
      } else {
        setUsers(JSON.parse(storedUsers));
      }

      setHalaqat(loadData("halaqat", []));
      setAttendance(loadData("attendance", []));
      setMemorization(loadData("memorization", []));
      setMessages(loadData("messages", []));
      setGroups(loadData("groups", []));
      setPayments(loadData("payments", []));

      const storedUser = localStorage.getItem("user");
      if (storedUser) setUser(JSON.parse(storedUser));

      setLoading(false);
    };

    initializeData();
  }, []);

  const login = (email, password) => {
    setLoading(true);
    const foundUser = users.find(
      (u) => u.email === email && u.password === password
    );
    // const foundChild = users.find(
    //   (u) => u.parentEmail === email && u.parentPassword === password
    // );

    if (foundUser) {
      setUser(foundUser);
      localStorage.setItem("user", JSON.stringify(foundUser));
      Swal.fire({
        icon: "success",
        title: "تم تسجيل الدخول بنجاح",
        showConfirmButton: false,
        timer: 1500,
      });
      navigate("/");
    }
    // else if (foundChild) {
    //   const parentUser = {
    //     id: `parent-${foundChild.id}`,
    //     name: `ولي أمر ${foundChild.name}`,
    //     email: foundChild.parentEmail,
    //     role: "parent",
    //     childrenIds: [foundChild.id],
    //   };
    //   setUser(parentUser);
    //   localStorage.setItem("user", JSON.stringify(parentUser));
    //   Swal.fire({
    //     icon: "success",
    //     title: "تم تسجيل الدخول كـ ولي أمر",
    //     showConfirmButton: false,
    //     timer: 1500,
    //   });
    //   navigate("/");
    // }
    else {
      Swal.fire({
        icon: "error",
        title: "خطأ في تسجيل الدخول",
        text: "البريد الإلكتروني أو كلمة المرور غير صحيحة",
      });
    }

    setLoading(false);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
    navigate("/auth/login");
  };

  const addUser = (newUser) => {
    setUsers((prevUsers) => {
      const exists = prevUsers.find((u) => u.id === newUser.id);
      let updated;

      if (exists) {
        updated = prevUsers.map((u) => (u.id === newUser.id ? newUser : u));
      } else {
        updated = [...prevUsers, newUser];
      }

      localStorage.setItem("users", JSON.stringify(updated));
      return updated;
    });
  };

  const updateUser = (id, updatedData) => {
    const updated = users.map((u) =>
      u.id === id ? { ...u, ...updatedData } : u
    );
    setUsers(updated);
    localStorage.setItem("users", JSON.stringify(updated));
    if (user?.id === id) {
      const updatedUser = { ...user, ...updatedData };
      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));
    }
  };

  const deleteUser = (id) => {
    const updated = users.filter((u) => u.id !== id);
    setUsers(updated);
    localStorage.setItem("users", JSON.stringify(updated));
  };

  const addHalaqa = (halaqa) => {
    const updated = [...halaqat, halaqa];
    setHalaqat(updated);
    localStorage.setItem("halaqat", JSON.stringify(updated));
  };

  const updateHalaqa = (id, data) => {
    const updated = halaqat.map((h) => (h.id === id ? { ...h, ...data } : h));
    setHalaqat(updated);
    localStorage.setItem("halaqat", JSON.stringify(updated));
  };

  const deleteHalaqa = (id) => {
    const updated = halaqat.filter((h) => h.id !== id);
    setHalaqat(updated);
    localStorage.setItem("halaqat", JSON.stringify(updated));
  };

  const addAttendance = (record) => {
    const updated = [...attendance, record];
    setAttendance(updated);
    localStorage.setItem("attendance", JSON.stringify(updated));
  };

  const updateAttendance = (id, data) => {
    const updated = attendance.map((a) =>
      a.id === id ? { ...a, ...data } : a
    );
    setAttendance(updated);
    localStorage.setItem("attendance", JSON.stringify(updated));
  };

  const deleteAttendance = (id) => {
    const updated = attendance.filter((a) => a.id !== id);
    setAttendance(updated);
    localStorage.setItem("attendance", JSON.stringify(updated));
  };

  const addMemorization = (record) => {
    const updated = [...memorization, record];
    setMemorization(updated);
    localStorage.setItem("memorization", JSON.stringify(updated));
  };

  const updateMemorization = (id, data) => {
    const updated = memorization.map((m) =>
      m.id === id ? { ...m, ...data } : m
    );
    setMemorization(updated);
    localStorage.setItem("memorization", JSON.stringify(updated));
  };

  const deleteMemorization = (id) => {
    const updated = memorization.filter((m) => m.id !== id);
    setMemorization(updated);
    localStorage.setItem("memorization", JSON.stringify(updated));
  };

  const addMessage = (msg) => {
    const updated = [...messages, msg];
    setMessages(updated);
    localStorage.setItem("messages", JSON.stringify(updated));
  };

  const updateMessage = (msg) => {
    const updated = messages.map((m) => (m.id === msg.id ? msg : m));
    setMessages(updated);
    localStorage.setItem("messages", JSON.stringify(updated));
  };

  const deleteMessage = (id) => {
    const updated = messages.filter((m) => m.id !== id);
    setMessages(updated);
    localStorage.setItem("messages", JSON.stringify(updated));
  };

  const addGroup = (group) => {
    const updated = [...groups, group];
    setGroups(updated);
    localStorage.setItem("groups", JSON.stringify(updated));
  };

  const updateGroup = (group) => {
    const updated = groups.map((g) => (g.id === group.id ? group : g));
    setGroups(updated);
    localStorage.setItem("groups", JSON.stringify(updated));
  };

  const deleteGroup = (id) => {
    const updated = groups.filter((g) => g.id !== id);
    setGroups(updated);
    localStorage.setItem("groups", JSON.stringify(updated));
    const filteredMessages = messages.filter((m) => m.groupId !== id);
    setMessages(filteredMessages);
    localStorage.setItem("messages", JSON.stringify(filteredMessages));
  };

  const getGroupMembers = (groupId) => {
    const group = groups.find((g) => g.id === groupId);
    return group ? users.filter((u) => group.members.includes(u.id)) : [];
  };

  const getChildrenOfParent = (parentEmail) => {
    return users.filter((u) => u.parentEmail === parentEmail);
  };

  const addPayment = (payment) => {
    const updated = [...payments, payment];
    setPayments(updated);
    localStorage.setItem("payments", JSON.stringify(updated));
  };

  const updatePayment = (payment) => {
    const updated = payments.map((p) => (p.id === payment.id ? payment : p));
    setPayments(updated);
    localStorage.setItem("payments", JSON.stringify(updated));
  };

  return (
    <UserContext.Provider
      value={{
        user,
        loading,
        users,
        halaqat,
        attendance,
        memorization,
        messages,
        groups,
        payments,
        login,
        logout,
        addUser,
        updateUser,
        deleteUser,
        addHalaqa,
        updateHalaqa,
        deleteHalaqa,
        addAttendance,
        updateAttendance,
        deleteAttendance,
        addMemorization,
        updateMemorization,
        deleteMemorization,
        addMessage,
        updateMessage,
        deleteMessage,
        addGroup,
        updateGroup,
        deleteGroup,
        getGroupMembers,
        getChildrenOfParent,
        addPayment,
        updatePayment,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export default UserProvider;
