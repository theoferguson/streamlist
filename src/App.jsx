import React from "react";
import { useAppSelector } from "./hooks/redux";
import { selectUser } from "./store/slices/userSlice";
import ConnectScreen from "./components/ConnectScreen";
import LoadingScreen from "./components/LoadingScreen";
import Layout from "./components/Layout/Layout";

export default function App() {
  const { status } = useAppSelector(selectUser);

  if (status === "idle" || status === "error") return <ConnectScreen />;
  if (status === "loading")                    return <LoadingScreen />;
  return <Layout />;
}
