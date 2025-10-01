import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Header from "./Header";
import Landing from "./Landing";
import Recipes from "./Recipes";
import Saved from "./Saved";
import FooterSection from "./FooterSection";
import RecipeDetails from "./RecipeDetails";
import LoginPage from "./LoginPage";
import SignupPage from "./SignupPage";
import AIGenerateRecipe from "./AIGenerateRecipe";

function App() {
  return (
    <Router>
      <Header />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/recipes" element={<Recipes />} />
        <Route path="/recipes/:id" element={<RecipeDetails />} />
        <Route path="/saved" element={<Saved />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/ai-generate" element={<AIGenerateRecipe />} />
      </Routes>
      <FooterSection />
    </Router>
  );
}

export default App;
