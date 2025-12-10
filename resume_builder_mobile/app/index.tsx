import { Redirect } from "expo-router";

export default function Index() {
  // Send users straight to the login screen as the app entry point
  return <Redirect href="/auth/Login" />;
}

