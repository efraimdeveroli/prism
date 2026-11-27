// Site-wide settings. Fill these in as things go live.
//
// - mint: the $PRISM contract address. While it's empty the site runs in
//   pre-launch mode: no CA, no buy buttons, and "be the first" wording instead
//   of live stats.
// - engineWallet: the PRISM engine wallet, shown on Transparency once set.
// - launchesOpen: turns on the Launch button on /launch (needs the real
//   launch back end wired in first).
// - xUrl / telegramUrl: empty strings hide the matching links everywhere.
export const SITE = {
  mint: 'HRYHP3wqTNJhf74ZweVjNyfRJ7VBgx8tJW2y2k2caNpm',
  engineWallet: '',
  launchesOpen: false,
  xUrl: 'https://x.com/tryprismlaunch',
  telegramUrl: '',
};

export const IS_LIVE = SITE.mint.length > 0;
