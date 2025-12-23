import { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";

// Save user info in localStorage
export const storeUserData = (user: { username: string; role: string }) => {
  if (typeof window !== "undefined") {
    localStorage.setItem("user", JSON.stringify(user));
  }
};

// Map roles to paths
const getRedirectPath = (role: string): string => {
  switch (role.toLowerCase()) {
    case "customer":
      return "/userhome/UserHome";
    case "business":
      return "/businhome/BusinHome";
    case "scrapdealer":
      return "/scraphome/ScrapHome";
    case "admin":
      return "/adminhome/Admin";
    case "ngo": // Added NGO role for consistency with LoginModal
      return "/ngohome/NGOHome"; // Assuming a path for NGO
    default:
      return "/";
  }
};

// Redirect user to their role page
export const redirectToRolePage = (role: string, router: AppRouterInstance) => {
  const path = getRedirectPath(role);
  router.push(path);
};

// Function to clear user data (e.g., on logout)
export const clearUserData = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('user');
  }
};

// Function to get user data
export const getUserData = () => {
  if (typeof window !== 'undefined') {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }
  return null;
};