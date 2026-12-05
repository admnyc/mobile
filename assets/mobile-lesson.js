(() => {
  const header = document.getElementById('learning-header');
  const heading = document.createElement('section');
  heading.id = 'mobile-lesson-heading';
  heading.setAttribute('aria-label','Lesson');
  const selectors = document.createElement('div');
  selectors.className = 'mobile-lesson-selectors';
  for (const [id,title] of [['course-select','Course'],['unit-select','Unit'],['lesson-select','Lesson']]) {
    const original = document.getElementById(id);
    const label = document.createElement('label');
    label.textContent = title;
    const select = document.createElement('select');
    function sync() {
      select.replaceChildren(...Array.from(original.options, option => new Option(option.text,option.value)));
      select.value = original.value;
    }
    select.onchange = () => {
      original.value = select.value;
      original.dispatchEvent(new Event('change',{bubbles:true}));
    };
    new MutationObserver(sync).observe(original,{childList:true,subtree:true});
    original.addEventListener('change',sync);
    sync();
    label.append(select);
    selectors.append(label);
  }
  const objective = document.createElement('p');
  objective.className = 'mobile-objective';
  const source = document.getElementById('objective-text');
  const syncObjective = () => {objective.textContent = source.textContent.trim();};
  new MutationObserver(syncObjective).observe(source,{childList:true,subtree:true,characterData:true});
  syncObjective();
  const tools = document.createElement('div');
  tools.className = 'mobile-math-tools';
  const mathDialog = document.createElement('dialog');
  mathDialog.id = 'mobile-math-dialog';
  const mathHeader = document.createElement('header');
  const mathTitle = document.createElement('strong');
  const mathLink = document.createElement('a');
  mathLink.textContent = 'Open in new tab ↗';
  mathLink.target = '_blank';
  mathLink.rel = 'noopener noreferrer';
  const closeMath = document.createElement('button');
  closeMath.type = 'button';
  closeMath.textContent = '× Close';
  closeMath.setAttribute('aria-label','Close math tool');
  closeMath.onclick = () => mathDialog.close();
  const mathFrame = document.createElement('iframe');
  mathHeader.append(mathTitle,mathLink,closeMath);
  mathDialog.append(mathHeader,mathFrame);
  document.body.append(mathDialog);
  for (const [text,url] of [
    ['Calculator','https://ti84calculator.io/ti84calc'],
    ['Desmos','https://www.desmos.com/calculator']
  ]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = text;
    button.onclick = () => {
      mathTitle.textContent = text;
      mathLink.href = url;
      mathFrame.title = text;
      if (mathFrame.getAttribute('src') !== url) mathFrame.src = url;
      mathDialog.showModal();
    };
    tools.append(button);
  }
  heading.append(selectors,objective,tools);
  header.prepend(heading);
  header.append(document.getElementById('objective-phase-progress'));
  const frame = document.getElementById('material-frame');
  let observedDocument;
  let contentObserver;
  let pendingHeight;
  function fitLesson() {
    cancelAnimationFrame(pendingHeight);
    pendingHeight = requestAnimationFrame(() => {
      const doc = frame.contentDocument;
      if (!doc?.body) return;
      const height = Math.ceil(doc.body.getBoundingClientRect().height);
      if (height > 0) {
        const value = height + 24 + 'px';
        if (frame.style.height !== value) frame.style.setProperty('height',value,'important');
      }
    });
  }
  function simplifyLesson() {
    let doc;
    try {doc = frame.contentDocument;} catch {return;}
    if (!doc?.head) return;
    if (observedDocument !== doc) {
      contentObserver?.disconnect();
      observedDocument = doc;
      contentObserver = new ResizeObserver(fitLesson);
      contentObserver.observe(doc.body);
      doc.fonts?.ready.then(fitLesson);
      doc.addEventListener('load',fitLesson,true);
    }
    if (doc.getElementById('mobile-lesson-content')) return;
    const style = doc.createElement('style');
    style.id = 'mobile-lesson-content';
    style.textContent = `
      .heading-controls-menu,.box-read-aloud,.animate-passage-button,.animate-box-button,
      .pane-ink-tools,.lesson-worked-controls,.closure-card-controls,.digital-side-column,
      .lesson-objective-row,.framing-tag {display:none!important}
      html,body {background:white!important;height:auto!important;min-height:0!important;overflow:visible!important}
      main.lesson,.lesson {padding:10px!important;max-width:100%!important}
      .section-question-grid,.practice-answer-layout {display:block!important}
      .section-question-card,.problem-question-card {width:100%!important;min-height:0!important}
    `;
    doc.head.append(style);
    fitLesson();
  }
  new MutationObserver(fitLesson).observe(frame,{attributes:true,attributeFilter:['style']});
  frame.addEventListener('load',simplifyLesson);
  window.addEventListener('resize',fitLesson);
  simplifyLesson();
})();
