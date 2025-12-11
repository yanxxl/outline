// Content script to extract headings from the page

function extractHeadings() {
  const headings = [];
  const headingElements = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
  
  headingElements.forEach((element, index) => {
    // Add a temporary ID if the element doesn't have one
    let id = element.id;
    if (!id) {
      id = 'outline-heading-' + index;
      element.setAttribute('id', id);
    }
    
    headings.push({
      level: parseInt(element.tagName.charAt(1)),
      text: element.textContent.trim(),
      id: id
    });
  });
  
  return headings;
}

// Scroll to a specific heading
function scrollToHeading(headingId) {
  const element = document.getElementById(headingId);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    
    // Highlight the heading temporarily
    element.style.backgroundColor = '#ffff99';
    element.style.transition = 'background-color 0.5s';
    setTimeout(() => {
      element.style.backgroundColor = '';
    }, 2000);
  }
}

// Get the currently visible heading
function getCurrentHeading() {
  const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6'));
  if (headings.length === 0) return null;
  
  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  
  // Find the heading closest to the top of the viewport
  let currentHeading = headings[0];
  let minDistance = Math.abs(scrollTop - (currentHeading.offsetTop || 0));
  
  for (let i = 1; i < headings.length; i++) {
    const heading = headings[i];
    const distance = Math.abs(scrollTop - (heading.offsetTop || 0));
    
    if (distance < minDistance) {
      minDistance = distance;
      currentHeading = heading;
    }
    
    // If we've scrolled past this heading and it's closer to the top than our current selection
    if ((heading.offsetTop || 0) <= scrollTop + 100 && distance < minDistance + 100) {
      minDistance = distance;
      currentHeading = heading;
    }
  }
  
  return currentHeading.id || null;
}

// Send headings to popup when requested
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getHeadings') {
    const headings = extractHeadings();
    sendResponse({ headings: headings });
  } else if (request.action === 'scrollToHeading') {
    scrollToHeading(request.headingId);
    sendResponse({ success: true });
  } else if (request.action === 'getCurrentHeading') {
    const headingId = getCurrentHeading();
    sendResponse({ headingId: headingId });
  }
});

// Notify popup when the current heading changes
let lastHeadingId = null;
window.addEventListener('scroll', () => {
  clearTimeout(window.scrollTimeout);
  window.scrollTimeout = setTimeout(() => {
    const currentHeadingId = getCurrentHeading();
    if (currentHeadingId !== lastHeadingId) {
      lastHeadingId = currentHeadingId;
      chrome.runtime.sendMessage({
        action: 'headingHighlighted',
        headingId: currentHeadingId
      });
    }
  }, 100);
});