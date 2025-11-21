import React, { useState, useEffect } from 'react';
import { generateQuizQuestions } from './services/geminiService';
import { Question, GameState } from './types';
import { Button } from './components/Button';
import { Card } from './components/Card';
import { Trophy, Play, RefreshCcw, CheckCircle, XCircle, Globe, Star, Sparkles, AlertCircle } from 'lucide-react';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>('START');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("Packing our bags...");

  const loadingMessages = [
    "Packing our bags...",
    "Flying to new lands...",
    "Looking for flags...",
    "Asking the explorer...",
  ];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (gameState === 'LOADING') {
      let i = 0;
      interval = setInterval(() => {
        i = (i + 1) % loadingMessages.length;
        setLoadingMessage(loadingMessages[i]);
      }, 1500);
    }
    return () => clearInterval(interval);
  }, [gameState]);

  const startGame = async () => {
    setGameState('LOADING');
    try {
      const fetchedQuestions = await generateQuizQuestions();
      setQuestions(fetchedQuestions);
      setScore(0);
      setCurrentQuestionIndex(0);
      setSelectedAnswer(null);
      setShowFeedback(false);
      setGameState('PLAYING');
    } catch (err) {
      console.error(err);
      setGameState('ERROR');
    }
  };

  const handleAnswer = (answer: string) => {
    if (showFeedback) return; // Prevent double clicking
    
    setSelectedAnswer(answer);
    setShowFeedback(true);
    
    const isCorrect = answer === questions[currentQuestionIndex].countryName;
    if (isCorrect) {
      setScore(s => s + 1);
    }
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setShowFeedback(false);
    } else {
      setGameState('FINISHED');
    }
  };

  const currentQuestion = questions[currentQuestionIndex];

  // -- RENDER FUNCTIONS --

  const renderStartScreen = () => (
    <div className="flex flex-col items-center justify-center min-h-[80vh] p-4 text-center space-y-8 animate-in fade-in zoom-in duration-500">
      <div className="relative">
        <div className="absolute -top-10 -left-10 text-brand-yellow animate-bounce-slow">
          <Star size={64} fill="currentColor" />
        </div>
        <div className="absolute -bottom-5 -right-10 text-brand-purple animate-wiggle">
          <Globe size={64} />
        </div>
        <h1 className="text-6xl md:text-8xl font-extrabold text-brand-blue drop-shadow-lg tracking-tight">
          Flag Fun
        </h1>
        <h2 className="text-3xl md:text-4xl font-bold text-brand-green mt-2">
          Explorer
        </h2>
      </div>
      
      <p className="text-xl text-slate-600 max-w-md font-bold bg-white/50 p-6 rounded-2xl backdrop-blur-sm">
        Travel the world! Can you guess which country the flag belongs to?
      </p>

      <Button onClick={startGame} size="lg" className="w-64 shadow-xl shadow-blue-200">
        <span className="flex items-center justify-center gap-3">
          <Play fill="currentColor" /> Start Adventure
        </span>
      </Button>
    </div>
  );

  const renderLoadingScreen = () => (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
      <div className="relative w-32 h-32">
        <div className="absolute inset-0 border-8 border-brand-blue/20 rounded-full"></div>
        <div className="absolute inset-0 border-8 border-brand-blue border-t-transparent rounded-full animate-spin"></div>
        <Globe className="absolute inset-0 m-auto text-brand-blue animate-pulse" size={48} />
      </div>
      <h3 className="text-2xl font-bold text-brand-blue animate-pulse">{loadingMessage}</h3>
    </div>
  );

  const renderErrorScreen = () => (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6">
      <AlertCircle size={80} className="text-brand-red" />
      <h2 className="text-3xl font-bold text-slate-700">Uh oh!</h2>
      <p className="text-xl text-slate-600">We couldn't find the flags. Please try again.</p>
      <Button onClick={startGame} variant="primary">Try Again</Button>
    </div>
  );

  const renderGameScreen = () => {
    if (!currentQuestion) return null;

    const isCorrect = selectedAnswer === currentQuestion.countryName;
    const progressPercent = ((currentQuestionIndex) / questions.length) * 100;

    return (
      <div className="max-w-2xl mx-auto w-full pb-10">
        {/* Header / Progress */}
        <div className="flex justify-between items-center mb-6 bg-white p-4 rounded-2xl shadow-sm">
          <div className="flex items-center gap-2 font-bold text-slate-500">
             <span className="bg-slate-100 px-3 py-1 rounded-lg text-sm">
               {currentQuestionIndex + 1} / {questions.length}
             </span>
          </div>
          <div className="flex-1 mx-4 h-4 bg-slate-100 rounded-full overflow-hidden">
            <div 
              className="h-full bg-brand-green transition-all duration-500 ease-out rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="flex items-center gap-2 font-bold text-brand-yellow text-xl">
            <Star fill="currentColor" /> {score}
          </div>
        </div>

        <Card className="p-6 md:p-10">
          {/* Flag Image */}
          <div className="aspect-video w-full bg-slate-50 rounded-2xl border-4 border-slate-100 overflow-hidden shadow-inner mb-8 flex items-center justify-center relative group">
             <img 
               src={`https://flagcdn.com/w640/${currentQuestion.isoCode}.png`}
               alt="Flag to guess"
               className="w-full h-full object-cover"
             />
          </div>

          <h2 className="text-2xl md:text-3xl font-bold text-center text-slate-700 mb-8">
            Which country is this?
          </h2>

          {/* Options Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentQuestion.options.map((option) => {
              let btnVariant: 'neutral' | 'success' | 'danger' = 'neutral';
              
              if (showFeedback) {
                if (option === currentQuestion.countryName) btnVariant = 'success';
                else if (option === selectedAnswer) btnVariant = 'danger';
              }

              return (
                <Button
                  key={option}
                  onClick={() => handleAnswer(option)}
                  disabled={showFeedback}
                  variant={btnVariant}
                  className="h-16 md:h-20 text-lg md:text-xl"
                >
                  {option}
                </Button>
              );
            })}
          </div>

          {/* Feedback Overlay / Section */}
          {showFeedback && (
            <div className="mt-8 animate-in slide-in-from-bottom-4 duration-300">
              <div className={`p-6 rounded-2xl ${isCorrect ? 'bg-brand-green/10 border-2 border-brand-green' : 'bg-brand-red/10 border-2 border-brand-red'}`}>
                <div className="flex items-center gap-4 mb-3">
                  {isCorrect ? (
                    <CheckCircle className="text-brand-green w-10 h-10 shrink-0" />
                  ) : (
                    <XCircle className="text-brand-red w-10 h-10 shrink-0" />
                  )}
                  <div>
                    <h3 className={`text-xl font-bold ${isCorrect ? 'text-brand-green' : 'text-brand-red'}`}>
                      {isCorrect ? "Awesome Job!" : "Nice try!"}
                    </h3>
                    <p className="text-slate-600 font-medium">
                       The correct answer is <strong>{currentQuestion.countryName}</strong>.
                    </p>
                  </div>
                </div>
                
                {/* Fun Fact */}
                <div className="bg-white/80 p-4 rounded-xl mt-2">
                   <p className="text-slate-700 italic">
                     <span className="font-bold not-italic mr-2">💡 Did you know?</span>
                     {currentQuestion.funFact}
                   </p>
                </div>

                <div className="mt-6 flex justify-end">
                  <Button onClick={nextQuestion} variant="primary" size="md">
                    {currentQuestionIndex < questions.length - 1 ? "Next Flag" : "See Score"}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>
    );
  };

  const renderFinishedScreen = () => {
    const isWin = score >= questions.length / 2;

    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-center space-y-8 animate-in zoom-in duration-500">
        <div className="relative">
           <Trophy size={120} className={isWin ? "text-brand-yellow drop-shadow-2xl" : "text-slate-300"} fill={isWin ? "currentColor" : "none"} />
           {isWin && <Sparkles className="absolute -top-4 -right-4 text-brand-blue animate-ping" size={40} />}
        </div>
        
        <div>
          <h2 className="text-4xl md:text-6xl font-extrabold text-brand-blue mb-2">
            {score === questions.length ? "Perfect Score!" : "Game Over!"}
          </h2>
          <p className="text-2xl font-bold text-slate-600">
            You got <span className="text-brand-green text-4xl">{score}</span> out of {questions.length} correct!
          </p>
        </div>

        <div className="grid gap-4 w-full max-w-xs">
          <Button onClick={startGame} size="lg" variant="primary">
            <span className="flex items-center justify-center gap-2">
              <RefreshCcw /> Play Again
            </span>
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="container mx-auto px-4 py-6 md:py-10 min-h-screen flex flex-col">
      {/* Header Logo (only show if not on start screen to avoid duplication) */}
      {gameState !== 'START' && (
        <header className="flex justify-center mb-4">
          <div className="flex items-center gap-2 text-brand-blue font-extrabold text-2xl opacity-80 hover:opacity-100 transition-opacity cursor-pointer" onClick={() => setGameState('START')}>
            <Globe size={28} /> Flag Fun
          </div>
        </header>
      )}

      <main className="flex-1 flex flex-col justify-center">
        {gameState === 'START' && renderStartScreen()}
        {gameState === 'LOADING' && renderLoadingScreen()}
        {gameState === 'PLAYING' && renderGameScreen()}
        {gameState === 'FINISHED' && renderFinishedScreen()}
        {gameState === 'ERROR' && renderErrorScreen()}
      </main>

      <footer className="mt-10 text-center text-slate-400 text-sm font-bold">
        <p>© {new Date().getFullYear()} Flag Fun Explorer • Built for Grade 1-2</p>
      </footer>
    </div>
  );
}

export default App;