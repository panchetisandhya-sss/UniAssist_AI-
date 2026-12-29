import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

export type Notification = {
  id: string;
  message: string;
  priority: number;
};

const useNotifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    const fetch = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user?.id) return;
      const { data, error } = await supabase
        .from('notifications')
        .select('id, message, priority')
        .eq('user_id', session.user.id);
      if (error) {
        console.error('Error fetching notifications', error);
        return;
      }
      const sorted = (data as Notification[]).sort((a, b) => b.priority - a.priority);
      setNotifications(sorted);
    };
    fetch();
  }, []);

  return notifications;
};

export default useNotifications;
