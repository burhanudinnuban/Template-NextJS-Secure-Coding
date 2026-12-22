import { type ApiSuccessBody, http, unwrap, unwrapPaginated } from '@/lib/api';
import type {
  CurrentIpAccess,
  IpWhitelistEntry,
  IpWhitelistPayload,
  IpWhitelistQuery,
} from './ipWhitelist.types';

/** Path parameters are always encoded (no path injection via ids). */
const entryPath = (id: string) => `/ip-whitelist/${encodeURIComponent(id)}`;

export const ipWhitelistApi = {
  list: ({ page, limit, search }: IpWhitelistQuery) =>
    unwrapPaginated(
      http.get<ApiSuccessBody<IpWhitelistEntry[]>>('/ip-whitelist', {
        params: { page, limit, search: search.trim() || undefined },
      }),
    ),

  current: () => unwrap(http.get<ApiSuccessBody<CurrentIpAccess>>('/ip-whitelist/current')),

  create: (payload: IpWhitelistPayload) =>
    unwrap(http.post<ApiSuccessBody<IpWhitelistEntry>>('/ip-whitelist', payload)),

  update: (id: string, payload: Partial<IpWhitelistPayload>) =>
    unwrap(http.patch<ApiSuccessBody<IpWhitelistEntry>>(entryPath(id), payload)),

  remove: async (id: string): Promise<void> => {
    await http.delete(entryPath(id));
  },
};
