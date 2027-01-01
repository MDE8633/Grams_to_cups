export interface AdSenseConfig {
  enabled: boolean;
  clientId: string;
  showPreviewPlaceholders: boolean;
  slots: {
    topLeaderboard: string;
    inContentChart: string;
    sidebarGuide: string;
    bottomBanner: string;
  };
}

export const SITE_CONFIG: {
  brandName: string;
  domain: string;
  alternateDomain: string;
  authorName: string;
  contactEmail: string;
  lastUpdated: string;
  adsense: AdSenseConfig;
} = {
  brandName: 'Grams to Cups',
  domain: 'https://grams2cups.com',
  alternateDomain: 'https://grams2cups.online',
  authorName: 'Mohammad Dawood Edris Ghanizada',
  contactEmail: 'hello@grams2cups.com',
  lastUpdated: 'January 2027',
  /**
   * Google AdSense Configuration
   * Replace `clientId` with your real publisher ID (e.g., "ca-pub-1234567890123456")
   * and populate each ad unit slot ID after approval, then set `enabled: true`.
   * Keep `showPreviewPlaceholders: false` in production and during AdSense review so
   * reviewers never see empty "reserved ad" boxes.
   */
  adsense: {
    enabled: false,
    clientId: '',
    showPreviewPlaceholders: false,
    slots: {
      topLeaderboard: '',
      inContentChart: '',
      sidebarGuide: '',
      bottomBanner: '',
    },
  },
};
