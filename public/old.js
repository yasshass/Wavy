// Only browsers too old for the phone app run this. On the plain address it must be a TV.
(function () {
  if (/^\/(index\.html)?$/.test(location.pathname)) { location.replace('/tv'); return; }
  document.getElementById('app').innerHTML = '<p class="late">\u0627\u0644\u0645\u062a\u0635\u0641\u0651\u062d \u0647\u0630\u0627 \u0642\u062f\u064a\u0645 \u0628\u0631\u0634\u0627. \u062d\u0644\u0651 \u0627\u0644\u0631\u0627\u0628\u0637 \u0641\u064a \u062a\u0644\u0641\u0648\u0646 \u0622\u062e\u0631.</p>';
}());
