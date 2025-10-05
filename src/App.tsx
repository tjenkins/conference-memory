import { MatchingGame } from "./components/MatchingGame";

function App() {
  return (
    <div className="flex flex-col items-center w-full min-h-screen bg-gray-100">
      <h1 className="my-8 text-4xl font-bold text-blue-700 drop-shadow-sm">
        Conference Matching Game
      </h1>
      <div className="flex overflow-hidden flex-col flex-1 w-full">
        <MatchingGame />
      </div>
    </div>
  );
}

export default App;
