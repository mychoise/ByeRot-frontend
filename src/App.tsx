import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { ArcadePopHubScreen } from './screens/ArcadePopHubScreen';
import { HangmanScreen } from './screens/HangmanScreen';
import { MemoryMatchScreen } from './screens/MemoryMatchScreen';
import { WordleScreen } from './screens/WordleScreen';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<ArcadePopHubScreen />} />
        <Route path="/wordle" element={<WordleScreen />} />
        <Route path="/hangman" element={<HangmanScreen />} />
        <Route path="/memory-match" element={<MemoryMatchScreen />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
