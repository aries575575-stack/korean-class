/* 새 계정으로 처음 로그인했을 때의 빈 상태. 이 파일은 공개되므로 실제 시간표나 자료를 넣지 않는다. */
function initialData(){
 return Store.validate({app:'korean-teacher',version:1,settings:{},classes:[],mats:[],lessons:[],plan:[],prog:{},tt:{},ttx:{}});
}
