// 요트다이스 가장 좋은 전략: 칸을 쓴 상태(4096) × 1~6 합계(0~63)마다 앞으로 더 받을 평균 점수
#include <stdio.h>
#include <string.h>
#include <stdlib.h>
#include <math.h>
int ms[462][7],nm,st[7];int id[6][6][6][6][6][6];static int nxt[462][7];static int cnt5;
static float EV[4096][64];static int pt[252][12];static int sub[252][32],ns[252];
int size(int*c){int s=0;for(int i=1;i<7;i++)s+=c[i];return s;}
void gen(int n,int d,int*c){if(d==7){if(!n){memcpy(ms[nm],c,28);id[c[1]][c[2]][c[3]][c[4]][c[5]][c[6]]=nm++;}return;}for(int k=n;k>=0;k--){c[d]=k;gen(n-k,d+1,c);}c[d]=0;}
int ID(int*c){return id[c[1]][c[2]][c[3]][c[4]][c[5]][c[6]];}
void E(double*e){for(int n=4;n>=0;n--)for(int i=st[n];i<st[n+1];i++){double t=0;for(int d=1;d<7;d++)t+=e[nxt[i][d]];e[i]=t/6;}}
int main(){int c[7]={0};for(int n=0;n<=5;n++){st[n]=nm;gen(n,1,c);}st[6]=nm;
 for(int i=0;i<st[5];i++)for(int d=1;d<7;d++){int q[7];memcpy(q,ms[i],28);q[d]++;nxt[i][d]=ID(q);}
 for(int i=0;i<252;i++){int*m=ms[st[5]+i],s=0,mx=0,h3=0,h2=0;for(int d=1;d<7;d++){s+=d*m[d];if(m[d]>mx)mx=m[d];if(m[d]==3)h3=1;if(m[d]==2)h2=1;}
  for(int k=0;k<6;k++)pt[i][k]=m[k+1]*(k+1);pt[i][6]=s;pt[i][7]=mx>=4?s:0;pt[i][8]=(h3&&h2)||mx==5?s:0;
  int run=0,b=0;for(int d=1;d<7;d++){run=m[d]?run+1:0;if(run>b)b=run;}pt[i][9]=b>=4?15:0;pt[i][10]=b>=5?30:0;pt[i][11]=mx==5?50:0;
  int q[7]={0};for(q[1]=0;q[1]<=m[1];q[1]++)for(q[2]=0;q[2]<=m[2];q[2]++)for(q[3]=0;q[3]<=m[3];q[3]++)for(q[4]=0;q[4]<=m[4];q[4]++)for(q[5]=0;q[5]<=m[5];q[5]++)for(q[6]=0;q[6]<=m[6];q[6]++)sub[i][ns[i]++]=ID(q);}
 for(int m=4095;m>=0;m--)for(int u=0;u<64;u++){if(m==4095){EV[m][u]=0;continue;}
  double e[462],v[462];for(int i=0;i<252;i++){double b=-1;for(int k=0;k<12;k++)if(!(m>>k&1)){int p=pt[i][k],nu=k<6?(u+p>63?63:u+p):u;double x=p+EV[m|1<<k][nu]+(k<6&&u<63&&nu==63?35:0);if(x>b)b=x;}e[st[5]+i]=b;}
  for(int r=0;r<2;r++){E(e);for(int i=0;i<252;i++){double b=-1;for(int j=0;j<ns[i];j++)if(e[sub[i][j]]>b)b=e[sub[i][j]];v[i]=b;}for(int i=0;i<252;i++)e[st[5]+i]=v[i];}
  E(e);EV[m][u]=e[0];}
 fprintf(stderr,"평균 %.3f\n",EV[0][0]);fwrite(EV,4,4096*64,stdout);return 0;}
