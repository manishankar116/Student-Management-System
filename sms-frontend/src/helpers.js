const SEVEN_DAYS_IN_MS = 7 * 24 * 60 * 60 * 1000

export const getLoginExpiry = () => {
  const storedExpiry = localStorage.getItem('loginExpiry')
  const parsedExpiry = Number(storedExpiry)

  if (!Number.isFinite(parsedExpiry)) {
    return null
  }

  return parsedExpiry
}

export const persistLogin = ({ token, role, username }) => {
  const expiryTime = Date.now() + SEVEN_DAYS_IN_MS

  localStorage.setItem('token', token)
  localStorage.setItem('role', role)
  localStorage.setItem('username', username)
  localStorage.setItem('loginExpiry', String(expiryTime))
}

export const clearLogin = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('role')
  localStorage.removeItem('username')
  localStorage.removeItem('loginExpiry')
}

export const checkUser = () => {
  const storedRole = localStorage.getItem('role')
  const storedToken = localStorage.getItem('token')
  const loginExpiry = getLoginExpiry()

  if (!storedRole || !storedToken || !loginExpiry || Date.now() > loginExpiry) {
    clearLogin()
    return null
  }

  return {
    role: storedRole,
    token: storedToken,
    username: localStorage.getItem('username') ?? '',
    loginExpiry,
  }
}

export let percentage = 0;

export const centerTextPlugin = {
  id: "centerText",
  beforeDraw: (chart) => {
    const { width } = chart;
    const { height } = chart;
    const ctx = chart.ctx;

    ctx.restore();

    const fontSize = (height / 100).toFixed(2);
    ctx.font = `${fontSize}em sans-serif`;
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";

    const text = `${percentage.toFixed(0)}%`; // 👈 dynamic value here
    const x = width / 2;
    const y = height / 2;

    ctx.fillText(text, x, y);
    ctx.save();
  },
};

export const formatDate= (dateString) => {
  const date = new Date(dateString);

  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
}

export const caluclateAttendancePercentage =  (attendanceData) => {
  const totalDays =  attendanceData?.length;
  const presentDays =  attendanceData?.filter(record => record.status === 'PRESENT').length;
  const absentDays =  attendanceData?.filter(record => record.status === 'ABSENT').length;
  percentage =  totalDays > 0 ? (presentDays / totalDays) * 100 : 0;
  
  return {
    totalDays,
    presentDays,
    absentDays,
    percentage: percentage.toFixed(2),
  }
}
