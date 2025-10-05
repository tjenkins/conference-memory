import { MatchingGame } from './components/MatchingGame'

function App() {
  return (
    <div className="w-full min-h-screen flex flex-col items-center bg-gray-100">
      <h1 className="text-4xl font-bold text-blue-700 my-8 drop-shadow-sm">Conference Matching Game</h1>
      <div className="w-full max-w-[1600px] shadow-xl rounded-lg overflow-hidden">
        <MatchingGame />
      </div>
    </div>
  )
}

export default App
