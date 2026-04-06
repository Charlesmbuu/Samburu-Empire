'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Game, GameScore } from '@/types';
import { useAuth } from '@/context/Providers';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function GamesPage() {
  const [games, setGames] = useState<Game[]>([]);
  const [leaderboards, setLeaderboards] = useState<Record<string, GameScore[]>>({});
  const [loading, setLoading] = useState(true);
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [gameScore, setGameScore] = useState(0);
  const [playing, setPlaying] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    const fetchGames = async () => {
      try {
        const { data: gamesData, error: gamesError } = await supabase
          .from('games')
          .select('*')
          .order('created_at', { ascending: false });

        if (gamesError) throw gamesError;
        setGames(gamesData || []);

        // Fetch leaderboards for each game
        for (const game of gamesData || []) {
          const { data: scoresData, error: scoresError } = await supabase
            .from('game_scores')
            .select('*')
            .eq('game_id', game.id)
            .order('score', { ascending: false })
            .limit(10);

          if (!scoresError && scoresData) {
            setLeaderboards((prev) => ({
              ...prev,
              [game.id]: scoresData,
            }));
          }
        }
      } catch (error) {
        console.error('Error fetching games:', error);
        toast.error('Failed to load games');
      } finally {
        setLoading(false);
      }
    };

    fetchGames();
  }, []);

  const handlePlayGame = (game: Game) => {
    if (game.game_type === 'paid' && !user) {
      toast.error('Please sign in to play paid games');
      return;
    }
    setSelectedGame(game);
    setGameScore(0);
    setPlaying(true);
  };

  const handleSubmitScore = async () => {
    if (!selectedGame || !user) return;

    try {
      const { error } = await supabase
        .from('game_scores')
        .insert([
          {
            user_id: user.id,
            game_id: selectedGame.id,
            score: gameScore,
            timestamp: new Date().toISOString(),
          },
        ]);

      if (error) throw error;

      toast.success(`Score saved! You scored ${gameScore} points!`);
      setPlaying(false);
      setSelectedGame(null);

      // Refresh leaderboards
      const { data: scoresData } = await supabase
        .from('game_scores')
        .select('*')
        .eq('game_id', selectedGame.id)
        .order('score', { ascending: false })
        .limit(10);

      if (scoresData) {
        setLeaderboards((prev) => ({
          ...prev,
          [selectedGame.id]: scoresData,
        }));
      }
    } catch (error) {
      console.error('Error submitting score:', error);
      toast.error('Failed to save score');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container max-w-6xl mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Games & Challenges</h1>
        <p className="text-gray-600 mb-12">Play games, earn points, and compete on leaderboards!</p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Games List */}
          <div className="lg:col-span-2">
            <div className="space-y-4">
              {games.length > 0 ? (
                games.map((game) => (
                  <div key={game.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h2 className="text-2xl font-bold text-gray-900">{game.name}</h2>
                        <p className="text-gray-600 mt-2">{game.description}</p>
                      </div>
                      <span className="text-4xl">🎮</span>
                    </div>

                    <div className="flex items-center gap-4 pt-4 border-t border-gray-200">
                      {game.game_type === 'paid' && (
                        <div>
                          <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-semibold">
                            ${game.entry_fee.toFixed(2)} Entry
                          </span>
                        </div>
                      )}
                      {game.game_type === 'free' && (
                        <div>
                          <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-semibold">
                            Free to Play
                          </span>
                        </div>
                      )}

                      <button
                        onClick={() => handlePlayGame(game)}
                        className="ml-auto px-6 py-2 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
                      >
                        Play Now
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="bg-white rounded-lg shadow-md p-12 text-center">
                  <p className="text-gray-600">No games available yet</p>
                </div>
              )}
            </div>
          </div>

          {/* Leaderboards */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-20">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Top Scores</h2>

              {games.length > 0 ? (
                games.slice(0, 3).map((game) => (
                  <div key={game.id} className="mb-6 pb-6 border-b border-gray-200 last:border-0">
                    <h3 className="font-bold text-gray-900 mb-3">{game.name}</h3>
                    <ol className="space-y-2">
                      {(leaderboards[game.id] || []).slice(0, 5).map((score, idx) => (
                        <li key={score.id} className="flex justify-between text-sm">
                          <span className="text-gray-600">
                            #{idx + 1} {score.score} pts
                          </span>
                          <span className="font-semibold">
                            {idx === 0 && '🥇'}
                            {idx === 1 && '🥈'}
                            {idx === 2 && '🥉'}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>
                ))
              ) : (
                <p className="text-gray-600 text-center py-8">No leaderboards yet</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Game Playing Modal */}
      {playing && selectedGame && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">{selectedGame.name}</h2>

            <div className="bg-gradient-to-br from-primary-100 to-accent-100 rounded-lg h-64 mb-6 flex items-center justify-center">
              <div className="text-center">
                <div className="text-6xl mb-4">🎮</div>
                <p className="text-gray-600 font-semibold">Current Score:</p>
                <p className="text-4xl font-bold text-primary-600">{gameScore}</p>
              </div>
            </div>

            <div className="space-y-3 mb-6">
              <button
                onClick={() => setGameScore(Math.floor(Math.random() * 100) + gameScore)}
                className="w-full px-4 py-2 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700"
              >
                Play Round
              </button>
              <button
                onClick={() => handleSubmitScore()}
                className="w-full px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700"
              >
                Submit Score
              </button>
              <button
                onClick={() => setPlaying(false)}
                className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
