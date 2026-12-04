/* Spread the orbit's sources evenly around the circle. */
(function(){var o=document.querySelectorAll('.orb');o.forEach(function(e,i){e.style.setProperty('--a',(360/o.length*i).toFixed(2)+'deg');e.style.setProperty('--i',i);});})();
