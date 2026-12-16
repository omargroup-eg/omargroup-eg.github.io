/* ===== أيقونات 3D بألوان عمر جروب (كحلي #141C6E / أحمر #C42439) ===== */
(function(){
  var N='#141C6E', N2='#3A46B4', N3='#6C77D8', R='#C42439', R2='#E4566B', W='#FFFFFF';
  function G(id,c1,c2,x1,y1,x2,y2){return '<linearGradient id="'+id+'" x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'"><stop offset="0" stop-color="'+c1+'"/><stop offset="1" stop-color="'+c2+'"/></linearGradient>';}
  function GL(id,c1){return '<linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+c1+'" stop-opacity=".85"/><stop offset="1" stop-color="'+c1+'" stop-opacity="0"/></linearGradient>';}
  function shadow(){return '<ellipse cx="24" cy="43" rx="13" ry="3.2" fill="'+N+'" opacity=".13"/>';}
  var I={};

  /* --- الأدوار --- */
  I.customer =
    '<defs>'+G('cu1','#3A46B4','#141C6E',0,0,1,1)+G('cu2','#E4566B','#C42439',0,0,1,1)+GL('cu3','#FFFFFF')+'</defs>'+shadow()+
    '<path d="M9 42c0-8.4 6.7-13.4 15-13.4S39 33.6 39 42z" fill="url(#cu1)"/>'+
    '<path d="M24 28.6c3 0 5.6.5 7.7 1.5-1.5 3-4.3 4.7-7.7 4.7s-6.2-1.7-7.7-4.7c2.1-1 4.7-1.5 7.7-1.5z" fill="url(#cu2)" opacity=".9"/>'+
    '<circle cx="24" cy="17.4" r="8.6" fill="url(#cu1)"/>'+
    '<circle cx="24" cy="17.4" r="8.6" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1"/>'+
    '<path d="M15.4 15.6c0-5 3.6-8.4 8.6-8.4 3.2 0 5.9 1.4 7.3 3.8-2.6-.6-4.6.4-6.2 1.8-1.8 1.6-4.4 1.4-6.2 2.6-.9.6-1.6 1.4-2 2.4-.9-.5-1.5-1.3-1.5-2.2z" fill="#fff" opacity=".22"/>'+
    '<circle cx="21" cy="15.2" r="2.4" fill="#fff" opacity=".3"/>'+
    '<path d="M16 42c0-4.6 3.6-7.6 8-7.6s8 3 8 7.6z" fill="url(#cu2)" opacity=".55"/>';

  I.staff =
    '<defs>'+G('st1','#3A46B4','#141C6E',0,0,1,1)+G('st2','#F2F4FF','#C9CEEF',0,0,1,1)+GL('st3','#FFFFFF')+'</defs>'+shadow()+
    '<path d="M8 42c0-8.4 7-13.4 16-13.4S40 33.6 40 42z" fill="url(#st1)"/>'+
    '<path d="M24 28.6l3.6 3.4-3.6 3-3.6-3z" fill="url(#st2)"/>'+
    '<rect x="28.5" y="31.5" width="9" height="6.6" rx="1.4" fill="url(#st2)"/>'+
    '<rect x="30" y="33.2" width="6" height="1" rx=".5" fill="'+N+'" opacity=".55"/>'+
    '<rect x="30" y="35.2" width="4" height="1" rx=".5" fill="'+N+'" opacity=".35"/>'+
    '<circle cx="24" cy="17" r="8.4" fill="url(#st1)"/>'+
    '<path d="M15.8 14.4c.6-4.2 4-7 8.2-7 4.4 0 7.8 3 8.2 7.2-2.6-1.8-5.4-2.6-8.2-2.6s-5.6.8-8.2 2.4z" fill="'+R+'"/>'+
    '<path d="M17.6 11.2c1.4-2.2 3.7-3.6 6.4-3.6s5 1.4 6.4 3.6c-2-.8-4.1-1.2-6.4-1.2s-4.4.4-6.4 1.2z" fill="url(#st3)" opacity=".5"/>'+
    '<circle cx="21" cy="14.6" r="2.2" fill="#fff" opacity=".28"/>';

  I.manager =
    '<defs>'+G('mg1','#3A46B4','#141C6E',0,0,1,1)+G('mg2','#E4566B','#C42439',0,0,1,1)+GL('mg3','#FFFFFF')+'</defs>'+shadow()+
    '<path d="M8 42c0-8.4 7-13.4 16-13.4S40 33.6 40 42z" fill="url(#mg1)"/>'+
    '<path d="M21.4 28.8h5.2l-1 6.4h-3.2z" fill="url(#mg2)"/>'+
    '<path d="M24 35.6l2.6-6.4h3.2L26.6 38.4z" fill="'+R+'" opacity=".85"/>'+
    '<circle cx="24" cy="16.8" r="8.4" fill="url(#mg1)"/>'+
    '<path d="M15.6 16c0-4.8 3.7-8.2 8.4-8.2s8.4 3.4 8.4 8.2c-1.6-2.4-4.4-4-8.4-4s-6.8 1.6-8.4 4z" fill="#0E1550"/>'+
    '<circle cx="21" cy="14.4" r="2.2" fill="#fff" opacity=".3"/>'+
    '<circle cx="24" cy="41.4" r="4.6" fill="url(#mg2)" opacity=".25"/>';

  /* --- الخدمات --- */
  I.phone =
    '<defs>'+G('ph1','#3A46B4','#141C6E',0,0,1,1)+G('ph2','#E4566B','#C42439',0,0,1,1)+'</defs>'+shadow()+
    '<rect x="14" y="6" width="20" height="34" rx="5" fill="url(#ph1)"/>'+
    '<rect x="16" y="9" width="16" height="27" rx="3" fill="#fff" opacity=".92"/>'+
    '<rect x="19" y="12" width="10" height="2.2" rx="1.1" fill="url(#ph2)"/>'+
    '<rect x="19" y="16.5" width="7" height="2" rx="1" fill="'+N+'" opacity=".35"/>'+
    '<rect x="19" y="20.5" width="10" height="2" rx="1" fill="'+N+'" opacity=".2"/>'+
    '<circle cx="24" cy="33" r="1.8" fill="'+R+'"/>'+
    '<path d="M14 11c0-2.8 2.2-5 5-5h10c2.8 0 5 2.2 5 5v2c-2-1.6-5-2.4-10-2.4S16 11.4 14 13z" fill="#fff" opacity=".18"/>';

  I.receipt =
    '<defs>'+G('rc1','#FFFFFF','#B9C0E8',0,0,1,1)+G('rc2','#E4566B','#C42439',0,0,1,1)+'</defs>'+shadow()+
    '<path d="M13 8h22v30l-3-2.4-3 2.4-3-2.4-3 2.4-3-2.4-3 2.4-3-2.4z" fill="url(#rc1)" stroke="'+N+'" stroke-width="1.1" stroke-opacity=".55"/>'+
    '<path d="M13 8h22v6H13z" fill="url(#rc2)"/>'+
    '<rect x="17" y="18" width="14" height="2.2" rx="1.1" fill="'+N+'" opacity=".45"/>'+
    '<rect x="17" y="23" width="10" height="2.2" rx="1.1" fill="'+N+'" opacity=".28"/>'+
    '<rect x="17" y="28" width="12" height="2.2" rx="1.1" fill="'+N+'" opacity=".18"/>'+
    '<path d="M13 8h22v3H13z" fill="#fff" opacity=".35"/>';

  I.bolt =
    '<defs>'+G('bl1','#FFD34D','#F0A21B',0,0,1,1)+G('bl2','#3A46B4','#141C6E',0,0,1,1)+'</defs>'+shadow()+
    '<circle cx="24" cy="22" r="15" fill="url(#bl2)"/>'+
    '<circle cx="24" cy="22" r="15" fill="none" stroke="#fff" stroke-opacity=".25"/>'+
    '<path d="M26.4 10l-9.6 13.2h6L20.4 34l10.4-13.8h-6.2z" fill="url(#bl1)"/>'+
    '<path d="M26.4 10l-4 5.5h4.6l-3.6 4.8 5.4-5.5h-2.4z" fill="#fff" opacity=".55"/>'+
    '<circle cx="18" cy="15" r="3.4" fill="#fff" opacity=".14"/>';

  I.wifi =
    '<defs>'+G('wf1','#3A46B4','#141C6E',0,0,1,1)+'</defs>'+shadow()+
    '<circle cx="24" cy="24" r="15" fill="url(#wf1)"/>'+
    '<path d="M24 31.6a2.6 2.6 0 100 5.2 2.6 2.6 0 000-5.2z" fill="#fff"/>'+
    '<path d="M16.8 27.6a10.2 10.2 0 0114.4 0" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>'+
    '<path d="M12.4 23.2a16.4 16.4 0 0123.2 0" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2.6" stroke-linecap="round"/>'+
    '<circle cx="18" cy="17" r="3.6" fill="#fff" opacity=".14"/>';

  I.transfer =
    '<defs>'+G('tr1','#3A46B4','#141C6E',0,0,1,1)+G('tr2','#E4566B','#C42439',0,0,1,1)+'</defs>'+shadow()+
    '<circle cx="24" cy="22" r="15" fill="url(#tr1)"/>'+
    '<path d="M14 19h13l-3.2-3.4" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'+
    '<path d="M34 27H21l3.2 3.4" fill="none" stroke="url(#tr2)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'+
    '<circle cx="34" cy="19" r="3.4" fill="url(#tr2)"/>'+
    '<circle cx="14" cy="27" r="3.4" fill="#fff" opacity=".9"/>'+
    '<circle cx="18" cy="15" r="3.6" fill="#fff" opacity=".14"/>';

  I.bag =
    '<defs>'+G('bg1','#E4566B','#C42439',0,0,1,1)+G('bg2','#3A46B4','#141C6E',0,0,1,1)+'</defs>'+shadow()+
    '<path d="M13 17h22l-2.4 21a3 3 0 01-3 2.6H18.4a3 3 0 01-3-2.6z" fill="url(#bg1)"/>'+
    '<path d="M18 17v-3.4a6 6 0 1112 0V17" fill="none" stroke="url(#bg2)" stroke-width="2.8" stroke-linecap="round"/>'+
    '<path d="M13 17h22l-.6 5H13.6z" fill="#fff" opacity=".18"/>'+
    '<rect x="20" y="26" width="8" height="2.4" rx="1.2" fill="#fff" opacity=".65"/>';

  I.orders =
    '<defs>'+G('or1','#FFFFFF','#DCE0F5',0,0,1,1)+G('or2','#3A46B4','#141C6E',0,0,1,1)+'</defs>'+shadow()+
    '<rect x="11" y="10" width="26" height="28" rx="4" fill="url(#or1)"/>'+
    '<rect x="11" y="10" width="26" height="7" rx="3" fill="url(#or2)"/>'+
    '<circle cx="17" cy="23" r="2.2" fill="'+R+'"/><rect x="21" y="21.6" width="12" height="2.4" rx="1.2" fill="'+N+'" opacity=".4"/>'+
    '<circle cx="17" cy="30" r="2.2" fill="'+R+'" opacity=".55"/><rect x="21" y="28.6" width="9" height="2.4" rx="1.2" fill="'+N+'" opacity=".25"/>';

  I.gear =
    '<defs>'+G('gr1','#5C69D6','#141C6E',0,0,1,1)+'</defs>'+shadow()+
    '<path d="M24 7l3 3.6 4.6-.8 1.2 4.5 4.2 2-1.6 4.4 2.6 3.8-3.4 3 .4 4.6-4.6.8-2 4.2-4.4-1.6-3.8 2.6-3-3.4-4.6.4-.8-4.6-4.2-2 1.6-4.4L6.6 21l3.4-3-.4-4.6 4.6-.8 2-4.2 4.4 1.6z" fill="url(#gr1)" transform="scale(.86) translate(3.9 3.9)"/>'+
    '<circle cx="24" cy="24" r="6.6" fill="#fff" opacity=".92"/>'+
    '<circle cx="24" cy="24" r="3.4" fill="'+N+'"/>'+
    '<circle cx="19" cy="17" r="3" fill="#fff" opacity=".18"/>';

  I.wallet =
    '<defs>'+G('wl1','#3A46B4','#141C6E',0,0,1,1)+G('wl2','#E4566B','#C42439',0,0,1,1)+'</defs>'+shadow()+
    '<rect x="8" y="14" width="32" height="22" rx="5" fill="url(#wl1)"/>'+
    '<path d="M8 19h32v-1a4 4 0 00-4-4H12a4 4 0 00-4 4z" fill="#fff" opacity=".16"/>'+
    '<rect x="26" y="21" width="16" height="10" rx="3" fill="url(#wl2)"/>'+
    '<circle cx="32" cy="26" r="2.4" fill="#fff" opacity=".9"/>';

  I.chart =
    '<defs>'+G('ch1','#5C69D6','#141C6E',0,0,1,1)+G('ch2','#E4566B','#C42439',0,0,1,1)+'</defs>'+shadow()+
    '<rect x="8" y="9" width="32" height="30" rx="5" fill="#fff"/>'+
    '<rect x="8" y="9" width="32" height="30" rx="5" fill="none" stroke="'+N+'" stroke-opacity=".12"/>'+
    '<rect x="13" y="24" width="5" height="10" rx="2" fill="url(#ch1)"/>'+
    '<rect x="21" y="18" width="5" height="16" rx="2" fill="url(#ch1)" opacity=".75"/>'+
    '<rect x="29" y="14" width="5" height="20" rx="2" fill="url(#ch2)"/>'+
    '<circle cx="31.5" cy="12" r="2" fill="'+R+'"/>';

  I.sim =
    '<defs>'+G('sm1','#5C69D6','#141C6E',0,0,1,1)+'</defs>'+shadow()+
    '<path d="M14 8h13l7 7v25a3 3 0 01-3 3H14a3 3 0 01-3-3V11a3 3 0 013-3z" fill="url(#sm1)"/>'+
    '<path d="M27 8l7 7h-7z" fill="#fff" opacity=".35"/>'+
    '<rect x="16" y="22" width="14" height="12" rx="2" fill="#fff" opacity=".9"/>'+
    '<path d="M16 26h14M16 30h14M20 22v12M25 22v12" stroke="'+N+'" stroke-width="1.1" opacity=".5"/>';

  I.fix =
    '<defs>'+G('fx1','#E4566B','#C42439',0,0,1,1)+'</defs>'+shadow()+
    '<path d="M30 8a8 8 0 00-7.4 11l-11 11a3.4 3.4 0 004.8 4.8l11-11A8 8 0 1030 8z" fill="url(#fx1)"/>'+
    '<circle cx="30" cy="16" r="3.2" fill="#fff" opacity=".7"/>'+
    '<path d="M13 30l4 4" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".5"/>';


  I.cap =
    '<defs>'+G('cp1','#5C69D6','#141C6E',0,0,1,1)+'</defs>'+shadow()+
    '<path d="M24 9l16 8-16 8-16-8z" fill="url(#cp1)"/>'+
    '<path d="M12 21v7c0 3 5.4 5 12 5s12-2 12-5v-7l-12 6z" fill="'+N+'" opacity=".85"/>'+
    '<path d="M24 9l16 8-6 3-10-5z" fill="#fff" opacity=".3"/>';
  I.shield =
    '<defs>'+G('sh1','#3A46B4','#141C6E',0,0,1,1)+G('sh2','#E4566B','#C42439',0,0,1,1)+'</defs>'+shadow()+
    '<path d="M24 7l14 5v11c0 8-6 13.6-14 16.6C16 36.6 10 31 10 23V12z" fill="url(#sh1)"/>'+
    '<path d="M24 7l14 5v5c-4 3-9 4.6-14 4.6S14 20 10 17v-5z" fill="#fff" opacity=".18"/>'+
    '<path d="M17.6 23.4l4.6 4.6 8.4-9" fill="none" stroke="url(#sh2)" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>';
  I.heart =
    '<defs>'+G('ht1','#E4566B','#C42439',0,0,1,1)+'</defs>'+shadow()+
    '<path d="M24 39S8 30.4 8 20.4A9.4 9.4 0 0124 15a9.4 9.4 0 0116 5.4C40 30.4 24 39 24 39z" fill="url(#ht1)"/>'+
    '<ellipse cx="17" cy="19" rx="4.4" ry="3" fill="#fff" opacity=".35" transform="rotate(-25 17 19)"/>';
  I.gamepad =
    '<defs>'+G('gp1','#5C69D6','#141C6E',0,0,1,1)+'</defs>'+shadow()+
    '<path d="M15 16h18a8 8 0 017.7 10l-1.6 7A4.6 4.6 0 0131 34l-3-4H20l-3 4a4.6 4.6 0 01-8.1-1l-1.6-7A8 8 0 0115 16z" fill="url(#gp1)"/>'+
    '<rect x="14" y="23" width="8" height="2.6" rx="1.3" fill="#fff"/><rect x="16.7" y="20.3" width="2.6" height="8" rx="1.3" fill="#fff"/>'+
    '<circle cx="32" cy="22" r="2.1" fill="'+R+'"/><circle cx="35.6" cy="25.6" r="2.1" fill="#fff" opacity=".8"/>';
  I.plane =
    '<defs>'+G('pl1','#5C69D6','#141C6E',0,0,1,1)+'</defs>'+shadow()+
    '<path d="M40 12c-1.4-1.4-4.4-1-6 .6l-5.6 5.6-13-3.4-3 3 10.6 6.6-5 5-6.4-.6-2 2 8.4 4.6 4.6 8.4 2-2-.6-6.4 5-5 6.6 10.6 3-3-3.4-13 5.6-5.6c1.6-1.6 2-4.6.6-6z" fill="url(#pl1)"/>';
  I.ticket =
    '<defs>'+G('tk1','#3A46B4','#141C6E',0,0,1,1)+'</defs>'+shadow()+
    '<path d="M8 17h32v5a3 3 0 000 6v5H8v-5a3 3 0 000-6z" fill="url(#tk1)"/>'+
    '<path d="M8 17h32v4H8z" fill="#fff" opacity=".2"/>'+
    '<path d="M20 17v16" stroke="#fff" stroke-width="1.6" stroke-dasharray="3 3" opacity=".6"/>'+
    '<circle cx="30" cy="25" r="3.2" fill="'+R+'"/>';
  I.doc =
    '<defs>'+G('dc1','#FFFFFF','#B9C0E8',0,0,1,1)+'</defs>'+shadow()+
    '<path d="M13 7h14l8 8v26H13z" fill="url(#dc1)" stroke="'+N+'" stroke-width="1.1" stroke-opacity=".55"/>'+
    '<path d="M27 7l8 8h-8z" fill="'+N+'" opacity=".25"/>'+
    '<rect x="17" y="20" width="14" height="2.2" rx="1.1" fill="'+N+'" opacity=".45"/>'+
    '<rect x="17" y="25" width="11" height="2.2" rx="1.1" fill="'+N+'" opacity=".3"/>';
  I.book =
    '<defs>'+G('bk1','#3A46B4','#141C6E',0,0,1,1)+'</defs>'+shadow()+
    '<path d="M9 11c5-2 10-2 15 1v26c-5-3-10-3-15-1z" fill="url(#bk1)"/>'+
    '<path d="M39 11c-5-2-10-2-15 1v26c5-3 10-3 15-1z" fill="'+N2+'"/>'+
    '<path d="M24 12v26" stroke="#fff" stroke-width="1.4" opacity=".35"/>';
  I.lock =
    '<defs>'+G('lk1','#5C69D6','#141C6E',0,0,1,1)+'</defs>'+shadow()+
    '<rect x="11" y="21" width="26" height="20" rx="5" fill="url(#lk1)"/>'+
    '<path d="M17 21v-5a7 7 0 0114 0v5" fill="none" stroke="'+N+'" stroke-width="3.4" stroke-linecap="round"/>'+
    '<circle cx="24" cy="29" r="3.2" fill="#fff"/><rect x="22.6" y="30" width="2.8" height="5" rx="1.4" fill="#fff"/>';
  I.user =
    '<defs>'+G('us1','#5C69D6','#141C6E',0,0,1,1)+'</defs>'+shadow()+
    '<circle cx="24" cy="17" r="8" fill="url(#us1)"/>'+
    '<path d="M9 42c0-8.4 6.7-13 15-13s15 4.6 15 13z" fill="'+N+'"/>'+
    '<circle cx="21" cy="14.6" r="2.2" fill="#fff" opacity=".3"/>';


  I.coins =
    '<defs>'+G('cn1','#FFD34D','#E0A100',0,0,1,1)+G('cn2','#FFE9A3','#F5C63A',0,0,1,1)+'</defs>'+shadow()+
    '<ellipse cx="24" cy="32" rx="12" ry="5.4" fill="url(#cn2)"/>'+
    '<rect x="12" y="26" width="24" height="6" fill="url(#cn2)"/>'+
    '<ellipse cx="24" cy="26" rx="12" ry="5.4" fill="url(#cn1)"/>'+
    '<ellipse cx="24" cy="22" rx="12" ry="5.4" fill="url(#cn2)"/>'+
    '<rect x="12" y="16" width="24" height="6" fill="url(#cn2)"/>'+
    '<ellipse cx="24" cy="16" rx="12" ry="5.4" fill="url(#cn1)"/>'+
    '<ellipse cx="20" cy="14.6" rx="4" ry="1.6" fill="#fff" opacity=".5"/>';
  I.clipboard =
    '<defs>'+G('cl1','#FFFFFF','#DCE0F5',0,0,1,1)+G('cl2','#3A46B4','#141C6E',0,0,1,1)+'</defs>'+shadow()+
    '<rect x="11" y="10" width="26" height="30" rx="4" fill="url(#cl1)"/>'+
    '<rect x="18" y="6" width="12" height="7" rx="2.6" fill="url(#cl2)"/>'+
    '<path d="M17 20l3 3 6-6" stroke="'+R+'" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'+
    '<rect x="17" y="29" width="13" height="2.2" rx="1.1" fill="'+N+'" opacity=".28"/>';
  I.bell =
    '<defs>'+G('bl1','#FFD34D','#E0A100',0,0,1,1)+G('bl2','#3A46B4','#141C6E',0,0,1,1)+'</defs>'+shadow()+
    '<path d="M24 8a10 10 0 00-10 10v7l-3 5h26l-3-5v-7A10 10 0 0024 8z" fill="url(#bl1)"/>'+
    '<path d="M20 33a4 4 0 008 0z" fill="url(#bl2)"/>'+
    '<circle cx="24" cy="6.6" r="2.6" fill="url(#bl2)"/>'+
    '<ellipse cx="19" cy="15" rx="3.4" ry="4.6" fill="#fff" opacity=".45"/>';


  /* --- مياه وغاز (v97) --- */
  I.drop =
    '<defs>'+G('dr1','#3A46B4','#141C6E',0,0,1,1)+G('dr2','#7FC4FF','#2E7BD6',0,0,1,1)+GL('dr3','#FFFFFF')+'</defs>'+shadow()+
    '<path d="M24 6.5c6.4 8.2 11 13.9 11 20.2 0 6.1-4.9 11-11 11s-11-4.9-11-11c0-6.3 4.6-12 11-20.2z" fill="url(#dr2)"/>'+
    '<path d="M24 6.5c6.4 8.2 11 13.9 11 20.2 0 6.1-4.9 11-11 11V6.5z" fill="url(#dr1)" opacity=".28"/>'+
    '<path d="M24 6.5c6.4 8.2 11 13.9 11 20.2 0 6.1-4.9 11-11 11s-11-4.9-11-11c0-6.3 4.6-12 11-20.2z" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="1.1"/>'+
    '<ellipse cx="19.4" cy="24.4" rx="3.1" ry="4.4" fill="#fff" opacity=".5" transform="rotate(-18 19.4 24.4)"/>'+
    '<circle cx="29.5" cy="30" r="1.7" fill="#fff" opacity=".3"/>';

  I.flame =
    '<defs>'+G('fl1','#FFB13D','#E0452F',0,0,1,1)+G('fl2','#E4566B','#C42439',0,0,1,1)+'</defs>'+shadow()+
    '<path d="M24 6c3.2 6.2 9.8 9.6 9.8 17.4C33.8 31.4 29.4 37 24 37s-9.8-5.6-9.8-13.6C14.2 15.6 20.8 12.2 24 6z" fill="url(#fl1)"/>'+
    '<path d="M24 17.4c1.7 3.4 5.1 5.3 5.1 9.5 0 4.4-2.3 8.1-5.1 8.1s-5.1-3.7-5.1-8.1c0-4.2 3.4-6.1 5.1-9.5z" fill="url(#fl2)"/>'+
    '<path d="M24 6c3.2 6.2 9.8 9.6 9.8 17.4C33.8 31.4 29.4 37 24 37V6z" fill="#fff" opacity=".10"/>'+
    '<ellipse cx="20.2" cy="27" rx="2.2" ry="3.6" fill="#fff" opacity=".35" transform="rotate(-14 20.2 27)"/>';


  /* --- منتجات (v98) --- */
  I.headphones =
    '<defs>'+G('hp1','#3A46B4','#141C6E',0,0,1,1)+G('hp2','#E4566B','#C42439',0,0,1,1)+'</defs>'+shadow()+
    '<path d="M10 27v-3a14 14 0 0128 0v3" fill="none" stroke="url(#hp1)" stroke-width="4.2" stroke-linecap="round"/>'+
    '<rect x="6.4" y="24.4" width="9.6" height="14" rx="4.6" fill="url(#hp2)"/>'+
    '<rect x="32" y="24.4" width="9.6" height="14" rx="4.6" fill="url(#hp2)"/>'+
    '<rect x="8.6" y="27" width="3.2" height="9" rx="1.6" fill="#fff" opacity=".45"/>'+
    '<rect x="34.2" y="27" width="3.2" height="9" rx="1.6" fill="#fff" opacity=".45"/>';

  I.plug =
    '<defs>'+G('pg1','#3A46B4','#141C6E',0,0,1,1)+G('pg2','#E4566B','#C42439',0,0,1,1)+'</defs>'+shadow()+
    '<rect x="13" y="14" width="22" height="19" rx="6" fill="url(#pg1)"/>'+
    '<rect x="17.6" y="8.4" width="3.6" height="8" rx="1.8" fill="url(#pg2)"/>'+
    '<rect x="26.8" y="8.4" width="3.6" height="8" rx="1.8" fill="url(#pg2)"/>'+
    '<path d="M24 33v5.6c0 2.6 2 4.4 4.6 4.4h2" fill="none" stroke="url(#pg1)" stroke-width="2.6" stroke-linecap="round"/>'+
    '<rect x="16.4" y="18.6" width="15.2" height="3.2" rx="1.6" fill="#fff" opacity=".38"/>';

  I.battery =
    '<defs>'+G('bt1','#3A46B4','#141C6E',0,0,1,1)+G('bt2','#FFD34D','#F0A21B',0,0,1,1)+'</defs>'+shadow()+
    '<rect x="8" y="15" width="30" height="17" rx="5" fill="url(#bt1)"/>'+
    '<rect x="39.4" y="20.4" width="3.6" height="6.2" rx="1.8" fill="url(#bt1)"/>'+
    '<path d="M25.4 18.6l-6.6 8.4h4.4l-1.4 5.4 6.8-8.6h-4.6z" fill="url(#bt2)"/>'+
    '<rect x="10.4" y="17.4" width="6" height="2.6" rx="1.3" fill="#fff" opacity=".28"/>';

  I.screen =
    '<defs>'+G('sc1','#3A46B4','#141C6E',0,0,1,1)+G('sc2','#7FC4FF','#2E7BD6',0,0,1,1)+'</defs>'+shadow()+
    '<rect x="12" y="6.6" width="24" height="34" rx="6" fill="url(#sc1)"/>'+
    '<rect x="15" y="10.4" width="18" height="26" rx="3.4" fill="url(#sc2)" opacity=".9"/>'+
    '<path d="M15.6 30l6.4-7.4 4.4 4.6 3.6-3.4 3 3.2v5.6a1.6 1.6 0 01-1.6 1.6H17a1.4 1.4 0 01-1.4-1.4z" fill="#fff" opacity=".45"/>';

  I.keyboard =
    '<defs>'+G('kb1','#3A46B4','#141C6E',0,0,1,1)+G('kb2','#E4566B','#C42439',0,0,1,1)+'</defs>'+shadow()+
    '<rect x="5" y="16" width="38" height="20" rx="5.4" fill="url(#kb1)"/>'+
    '<rect x="9" y="20" width="5" height="4" rx="1.4" fill="#fff" opacity=".55"/>'+
    '<rect x="16.4" y="20" width="5" height="4" rx="1.4" fill="#fff" opacity=".55"/>'+
    '<rect x="23.8" y="20" width="5" height="4" rx="1.4" fill="#fff" opacity=".55"/>'+
    '<rect x="31.2" y="20" width="5" height="4" rx="1.4" fill="#fff" opacity=".55"/>'+
    '<rect x="13" y="27.6" width="22" height="4.4" rx="1.8" fill="url(#kb2)"/>';

  I.mouse =
    '<defs>'+G('ms1','#3A46B4','#141C6E',0,0,1,1)+G('ms2','#E4566B','#C42439',0,0,1,1)+'</defs>'+shadow()+
    '<path d="M24 6.6c6.4 0 11 4.8 11 11.6v11.4c0 7-4.6 11.8-11 11.8s-11-4.8-11-11.8V18.2c0-6.8 4.6-11.6 11-11.6z" fill="url(#ms1)"/>'+
    '<path d="M24 6.6c6.4 0 11 4.8 11 11.6v3.4H13v-3.4C13 11.4 17.6 6.6 24 6.6z" fill="url(#ms2)" opacity=".9"/>'+
    '<rect x="22.4" y="12.4" width="3.2" height="7.4" rx="1.6" fill="#fff" opacity=".8"/>';

  window.OG_ICONS3D = I;
})();
