import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { InteractionManager } from 'react-native';

export default function HomeScreenRedirect() {
  const router = useRouter();

  useEffect(() => {
    // Defer navigation until after the navigation system is fully mounted
    // InteractionManager ensures navigation happens after all interactions are complete
    const interaction = InteractionManager.runAfterInteractions(() => {
      router.replace('/login-selection');
    });

    return () => interaction.cancel();
  }, [router]);

  return null;
}
