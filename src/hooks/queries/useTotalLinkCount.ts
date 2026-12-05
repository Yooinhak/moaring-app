import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '../../utils/react-query/queryKeys';
import { supabase } from '../../utils/supabase/client';

/**
 * 내가 볼 수 있는 전체 링크 수 (RLS 기준, head count).
 * 키를 FOLDER_LIST 아래에 두어 링크 저장·삭제·폴더 삭제 때 이미 하는
 * invalidateQueries([FOLDER_LIST]) 에 함께 무효화되게 한다.
 * 그룹 참여·나가기·삭제는 GROUP_LIST 만 무효화하므로 거기서는 이 키를 따로 무효화한다 (useGroups).
 */
export const TOTAL_LINK_COUNT_KEY = [queryKeys.FOLDER_LIST, 'total-link-count'] as const;

export function useTotalLinkCountQuery() {
  return useQuery({
    queryKey: TOTAL_LINK_COUNT_KEY,
    queryFn: async () => {
      const { count, error } = await supabase.from('posts').select('id', { count: 'exact', head: true });
      if (error) throw error;
      return count ?? 0;
    },
  });
}
