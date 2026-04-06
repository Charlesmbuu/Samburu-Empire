'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/Providers';
import { supabase } from '@/lib/supabase';
import { Challenge, UserChallenge } from '@/types';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function ChallengesPage() {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [userChallenges, setUserChallenges] = useState<UserChallenge[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const fetchChallenges = async () => {
      try {
        const { data: challengesData, error: challengesError } = await supabase
          .from('challenges')
          .select('*')
          .order('created_at', { ascending: false });

        if (challengesError) throw challengesError;
        setChallenges(challengesData || []);

        if (isAuthenticated && user) {
          const { data: userChallengesData, error: userChallengesError } = await supabase
            .from('user_challenges')
            .select('*')
            .eq('user_id', user.id);

          if (userChallengesError) throw userChallengesError;
          setUserChallenges(userChallengesData || []);
        }
      } catch (error) {
        console.error('Error fetching challenges:', error);
        toast.error('Failed to load challenges');
      } finally {
        setLoading(false);
      }
    };

    fetchChallenges();
  }, [isAuthenticated, user?.id]);

  const handleStartChallenge = async (challenge: Challenge) => {
    if (!isAuthenticated) {
      router.push('/auth/sign-in');
      return;
    }

    try {
      const { error } = await supabase
        .from('user_challenges')
        .insert([
          {
            user_id: user!.id,
            challenge_id: challenge.id,
            progress_json: { progress: 0 },
          },
        ]);

      if (error) {
        if (error.code === '23505') {
          toast.error('You have already started this challenge');
          return;
        }
        throw error;
      }

      toast.success('Challenge started! Good luck!');

      // Refresh user challenges
      const { data: updatedChallenges } = await supabase
        .from('user_challenges')
        .select('*')
        .eq('user_id', user!.id);

      if (updatedChallenges) {
        setUserChallenges(updatedChallenges);
      }
    } catch (error) {
      console.error('Error starting challenge:', error);
      toast.error('Failed to start challenge');
    }
  };

  const isStarted = (challengeId: string) => {
    return userChallenges.some((uc) => uc.challenge_id === challengeId);
  };

  const isCompleted = (challengeId: string) => {
    return userChallenges.some((uc) => uc.challenge_id === challengeId && uc.completed_at);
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
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Challenges</h1>
        <p className="text-gray-600 mb-12">Complete challenges to earn rewards and unlock badges!</p>

        {challenges.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {challenges.map((challenge) => {
              const started = isStarted(challenge.id);
              const completed = isCompleted(challenge.id);

              return (
                <div
                  key={challenge.id}
                  className={`rounded-lg shadow-md p-6 transition-all ${
                    completed
                      ? 'bg-green-50 border-2 border-green-300'
                      : `bg-white ${started ? 'border-2 border-primary-300' : ''}`
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <h2 className="text-xl font-bold text-gray-900 flex-1">{challenge.name}</h2>
                    {completed && <span className="text-2xl">✅</span>}
                  </div>

                  <p className="text-gray-600 mb-4">{challenge.description}</p>

                  {/* Reward Info */}
                  <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-sm font-semibold text-yellow-900">
                      {challenge.reward_type === 'badge' && '🏆 Badge Reward'}
                      {challenge.reward_type === 'credits' && '💰 Credits Reward'}
                      {challenge.reward_type === 'coupon' && '🎟️ Coupon Reward'}
                    </p>
                    <p className="text-sm text-yellow-800">
                      {challenge.reward_type === 'credits' && `${challenge.reward_value.toFixed(2)} Credits`}
                      {challenge.reward_type !== 'credits' && challenge.reward_value.toFixed(2)}
                    </p>
                  </div>

                  {/* Type Badge */}
                  <div className="mb-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      challenge.challenge_type === 'mall_wide'
                        ? 'bg-blue-100 text-blue-800'
                        : challenge.challenge_type === 'store_specific'
                        ? 'bg-purple-100 text-purple-800'
                        : 'bg-pink-100 text-pink-800'
                    }`}>
                      {challenge.challenge_type === 'mall_wide' && '🏬 Mall-wide'}
                      {challenge.challenge_type === 'store_specific' && '🏪 Store-specific'}
                      {challenge.challenge_type === 'game_specific' && '🎮 Game-specific'}
                    </span>
                  </div>

                  {/* Action Button */}
                  <button
                    onClick={() => handleStartChallenge(challenge)}
                    disabled={completed || (started && !completed)}
                    className={`w-full py-2 rounded-lg font-semibold transition-colors ${
                      completed
                        ? 'bg-green-600 text-white cursor-not-allowed opacity-70'
                        : started && !completed
                        ? 'bg-blue-600 text-white cursor-not-allowed opacity-70'
                        : 'bg-primary-600 text-white hover:bg-primary-700'
                    }`}
                  >
                    {completed && 'Completed ✓'}
                    {started && !completed && 'In Progress'}
                    {!started && !completed && 'Start Challenge'}
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <p className="text-gray-600 mb-6">No challenges available yet</p>
            <Link href="/" className="text-primary-600 hover:text-primary-700 font-bold">
              Explore the Mall
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
