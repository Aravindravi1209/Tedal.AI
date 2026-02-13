import { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { fetchStages } from "./api/client";
import AppLayout from "./components/layout/AppLayout";
import AfterAssessment from "./components/stages/AfterAssessment";
import BeforeAssessment from "./components/stages/BeforeAssessment";
import LogicSandbox from "./components/stages/LogicSandbox";
import ResultsDashboard from "./components/stages/ResultsDashboard";
import SocraticChat from "./components/stages/SocraticChat";
import WelcomeScreen from "./components/stages/WelcomeScreen";
import { useLearning } from "./context/LearningContext";

function StageFlow() {
  const { stages, setStages, currentStage, comparison } = useLearning();

  useEffect(() => {
    if (stages.length === 0) {
      fetchStages().then(setStages).catch(() => setStages([]));
    }
  }, [stages.length, setStages]);

  return (
    <AppLayout>
      {currentStage === "welcome" ? <WelcomeScreen /> : null}
      {currentStage === "before_assessment" ? <BeforeAssessment /> : null}
      {currentStage === "socratic_chat" ? <SocraticChat /> : null}
      {currentStage === "logic_sandbox" ? <LogicSandbox /> : null}
      {currentStage === "after_assessment" ? <AfterAssessment /> : null}
      {comparison ? <ResultsDashboard /> : null}
    </AppLayout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="*" element={<StageFlow />} />
      </Routes>
    </BrowserRouter>
  );
}
