import { useEffect, useState, useMemo } from 'react'
import { supabase } from './lib/supabase'

const DESTINATIONS = {
  WELCOME: 'welcome',
  ADD_ACCOUNT: 'add_account',
  TASK_LIST: 'task_list',
  SETTINGS: 'settings',
  LINK_DESKTOP: 'link_desktop',
  DESKTOP_PRO: 'desktop_pro'
};

export default function App() {
  const [session, setSession] = useState(null)
  const [currentDestination, setCurrentDestination] = useState(DESTINATIONS.WELCOME)
  const openurl = useMemo(() => {
    return (url) => {
      const normalized = url.includes('://') ? url : `https://${url};
      window.open(normalized, '_blank');`
    };
  }, []);
}