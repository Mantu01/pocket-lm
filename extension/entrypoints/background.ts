export default defineBackground(() => {
  chrome.runtime.onInstalled.addListener(()=>{
    chrome.contextMenus.create({
      id:'test',
      title:'Title Test',
      contexts:['all'] 
    });
  });
});
