const form = document.querySelector('#idea-form');
const postButton = document.querySelector('#post-button');
const ideas = document.querySelector('#ideas');
const loadState = document.querySelector('#load-state');

function showError(element, message = '') {
  element.textContent = message;
  element.hidden = !message;
}

async function request(path, options) {
  const response = await fetch(path, options);
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || `Server returned ${response.status}`);
  }
  return response.json();
}

function textElement(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}

function renderIdea(idea) {
  const article = document.createElement('article');
  article.append(
    textElement('h3', idea.title),
    textElement('p', idea.description),
    textElement('p', `Status: ${idea.status}`),
    textElement('p', `Votes: ${idea.votes}`),
  );
  if (idea.duplicate_note) {
    article.append(textElement('p', `Note: ${idea.duplicate_note}`));
  }
  const button = textElement('button', 'Upvote');
  button.type = 'button';
  button.setAttribute('aria-label', `Upvote ${idea.title}`);
  const error = textElement('p', '');
  error.setAttribute('role', 'alert');
  error.hidden = true;
  button.addEventListener('click', async () => {
    showError(error);
    setVotingDisabled(true);
    try {
      const saved = await request(`/api/ideas/${idea.id}/vote`, { method: 'POST' });
      article.replaceWith(renderIdea(saved));
    } catch (failure) {
      showError(error, `Could not save your Vote: ${failure.message}`);
    } finally {
      setVotingDisabled(false);
    }
  });
  article.append(button, error);
  return article;
}

function setVotingDisabled(disabled) {
  for (const button of ideas.querySelectorAll('button')) {
    button.disabled = disabled;
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const error = document.querySelector('#post-error');
  showError(error);
  postButton.disabled = true;
  try {
    const saved = await request('/api/ideas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: form.elements.title.value,
        description: form.elements.description.value,
      }),
    });
    ideas.append(renderIdea(saved));
    loadState.hidden = true;
    form.reset();
  } catch (failure) {
    showError(error, `Could not post your Idea: ${failure.message}`);
  } finally {
    postButton.disabled = false;
  }
});

async function loadIdeas() {
  try {
    const saved = await request('/api/ideas');
    ideas.replaceChildren(...saved.map(renderIdea));
    loadState.textContent = 'No Ideas yet. Post the first Idea.';
    loadState.hidden = saved.length > 0;
  } catch (failure) {
    loadState.hidden = true;
    showError(document.querySelector('#load-error'), `Could not load Ideas: ${failure.message}`);
  } finally {
    postButton.disabled = false;
  }
}

loadIdeas();
