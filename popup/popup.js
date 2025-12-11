// Popup script to display the outline

document.addEventListener('DOMContentLoaded', () => {
  // Request headings from content script
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.tabs.sendMessage(tabs[0].id, { action: 'getHeadings' }, (response) => {
      if (chrome.runtime.lastError) {
        console.error('Error:', chrome.runtime.lastError);
        document.getElementById('outline-container').innerHTML = 
          '<div class="no-headings">Error loading outline. Please refresh the page.</div>';
        return;
      }
      
      if (response && response.headings) {
        displayOutline(response.headings);
      }
    });
  });
});

function displayOutline(headings) {
  const container = document.getElementById('outline-container');
  
  if (headings.length === 0) {
    container.innerHTML = '<div class="no-headings">No headings found on this page</div>';
    return;
  }
  
  container.innerHTML = '';
  
  headings.forEach(heading => {
    const item = document.createElement('div');
    item.className = `heading-item heading-level-${heading.level}`;
    item.textContent = heading.text;
    item.setAttribute('data-id', heading.id);
    
    item.addEventListener('click', () => {
      // Send message to content script to scroll to the heading
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        chrome.tabs.sendMessage(tabs[0].id, { 
          action: 'scrollToHeading', 
          headingId: heading.id 
        }, (response) => {
          if (chrome.runtime.lastError) {
            console.error('Error scrolling to heading:', chrome.runtime.lastError);
            return;
          }
          
          // Close popup after clicking
          window.close();
        });
      });
    });
    
    container.appendChild(item);
  });
}

// Listen for scroll events from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'headingHighlighted') {
    // Highlight the corresponding heading in the outline
    const items = document.querySelectorAll('.heading-item');
    items.forEach(item => {
      if (item.getAttribute('data-id') === request.headingId) {
        item.style.borderLeftColor = '#007bff';
        item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } else {
        item.style.borderLeftColor = 'transparent';
      }
    });
  }
});