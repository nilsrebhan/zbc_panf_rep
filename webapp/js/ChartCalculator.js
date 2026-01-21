sap.ui.define(["sap/ui/base/Object","./lodash"], function (BaseObject,lodash) {

  /**
   * Constructor for a new MyClass instance.
   *
   * @class
   * Description for MyClass
   * @extends sap.ui.base.Object
   * @alias foo.bar.MyClass
   */
  const C = BaseObject.extend("phs.hcm.zbcpanfrep.ChartCalculator", /** @lends foo.bar.MyClass.prototype */ {
    constructor: function (oChartModel) {
      this.model = oChartModel;
    }
  });

  C.prototype.doCalculations = function(aData){
    
    this.model.setProperty("/bukrsType", this.calculateByBukrsTypeChart(aData));
    this.model.setProperty("/bukrsStatus", this.calculateByBukrsStatusChart(aData));
    this.model.setProperty("/bukrsHC", this.calculateByBukrsHCChart(aData));
    this.model.setProperty("/SfMa", this.calculateByBukrsSfMa(aData));
    this.model.setProperty("/SfMag", this.calculateByBukrsSfMag(aData));    
    this.model.setProperty("/oldest", this.generateOldestList(aData));    
    this.model.setProperty("/department", this.calculateByDepartment(aData));
    this.model.setProperty("/requester", this.calculateByRequester(aData));
    
  },
   C.prototype.generateOldestList = function(aData){
    var aResults = [];
    var data = [];

    for (let index = 0; index < aData.length; index++) {
      const panf = aData[index];
      if(panf.SfStellBezText !== "" && panf.Status === 'STARTED'){
        data.push(panf);
      }
    }
    var sorted = Array.from(data);
    sorted = sorted.sort((a, b) => a.InitDate.getTime() - b.InitDate.getTime());
    aResults = sorted.slice(0,10);
    return aResults;
 },
  C.prototype.calculateByBukrsTypeChart = function(aData){

    var s = {
      Bukrs : 0,
      BukrsText : "",
      New : 0,
      Replacement : 0
    };

    var aBukrsData = [];

    for (let index = 0; index < aData.length; index++) {
        const panf = aData[index];

        let idx = aBukrsData.findIndex((e) => e.Bukrs === panf.Bukrs);
        if (idx === -1) {
          let o = Object.assign({}, s);
          o.Bukrs = panf.Bukrs;
          o.BukrsText = ( panf.BukrsText === '' ) ? 'Ohne' : panf.BukrsText;
          o.New = 0;
          o.Replacement = 0;

          if(panf.Type === 'N'){
            o.New = 1;
          }
          if(panf.Type === 'R'){
            o.Replacement = 1;
          }

          aBukrsData.push(o);
        }else{
          if(panf.Type === 'N'){
            aBukrsData[idx].New = aBukrsData[idx].New + 1;  
          }
          if(panf.Type === 'R'){
            aBukrsData[idx].Replacement = aBukrsData[idx].Replacement + 1;  
          }

        }
      }

    
    return aBukrsData;
  },
  C.prototype.calculateByBukrsHCChart = function(aData){

    var s = {
      Bukrs : 0,
      BukrsText : "",
      Approved : 0,
      NotApproved : 0,
      Total : 0
    };

    var aBukrsData = [];

    for (let index = 0; index < aData.length; index++) {
        const panf = aData[index];

        let idx = aBukrsData.findIndex((e) => e.Bukrs === panf.Bukrs);
        if (idx === -1) {
          let o = Object.assign({}, s);
          o.Bukrs = panf.Bukrs;
          o.BukrsText = ( panf.BukrsText === '' ) ? 'Ohne' : panf.BukrsText;
      
  
          if(panf.HcApprovedBudg){
            o.Approved = 1;
          }else{
            o.NotApproved = 1;
          }

          o.Total = o.Approved + o.NotApproved;

          aBukrsData.push(o);
        }else{
 
          if(panf.HcApprovedBudg){
            aBukrsData[idx].Approved = aBukrsData[idx].Approved + 1;  
          }else{
            aBukrsData[idx].NotApproved = aBukrsData[idx].NotApproved + 1;  
          }

          aBukrsData[idx].Total = aBukrsData[idx].Approved + aBukrsData[idx].NotApproved;

        }
        
      }
    
    return aBukrsData;
  },
  C.prototype.calculateByBukrsSfMa = function(aData){

    var s = {
      SfMa : 0,
      SfMaText : "",
      Count : 0
    };

    var aBukrsData = [];

    for (let index = 0; index < aData.length; index++) {
        const panf = aData[index];

        let idx = aBukrsData.findIndex((e) => e.SfMa === panf.SfMa);
        if (idx === -1) {
          let o = Object.assign({}, s);
          o.SfMa = panf.SfMa;
          o.SfMaText = ( panf.SfMaText === '' ) ? panf.SfMa : panf.SfMaText;
          o.Count = 1

          aBukrsData.push(o);
        }else{
            aBukrsData[idx].Count = aBukrsData[idx].Count + 1;  
        }
      }

    
    return aBukrsData;
  },
  C.prototype.calculateByBukrsSfMag = function(aData){

    var s = {
      SfMag : 0,
      SfMagText : "",
      Count : 0
    };

    var aResults = [];

    for (let index = 0; index < aData.length; index++) {
        const panf = aData[index];

        let idx = aResults.findIndex((e) => e.SfMag === panf.SfMag);
        if (idx === -1) {
          let o = Object.assign({}, s);
          o.SfMag = panf.SfMa;
          o.SfMagText = ( panf.SfMagText === '' ) ? panf.SfMag : panf.SfMagText;
          o.Count = 1

          aResults.push(o);
        }else{
            aResults[idx].Count = aResults[idx].Count + 1;  
        }
      }
    
    return aResults;
  },
  C.prototype.calculateByBukrsStatusChart = function(aData){

    var data = [];

    /*for (let index = 0; index < aData.length; index++) {
      const panf = aData[index];
      
      if(panf.Status === 'STARTED' || panf.Status === 'COMPLETED' || panf.Status === 'WITHDRAWN' || panf.Status === 'ERROR' ){
        data.push(panf);
      }
    }*/

    data = aData;

    var s = {
      Bukrs : 0,
      BukrsText : "",
      StatusText : 0,
      DRAFT : 0,
      STARTED : 0,
      ERROR : 0,
      COMPLETED : 0,
      WITHDRAWN : 0,
      ARCHIVED : 0,
      XI_DRAFT : 0,
      XI_REJECTD : 0
    };

    var aBukrsData = [];

    for (let index = 0; index < data.length; index++) {
        const panf = data[index];

        let idx = aBukrsData.findIndex((e) => e.Bukrs === panf.Bukrs);
        if (idx === -1) {
          let o = Object.assign({}, s);
          o.Bukrs = panf.Bukrs;
          o.BukrsText = ( panf.BukrsText === '' ) ? 'Ohne' : panf.BukrsText;

          o[panf.Status] = o[panf.Status] + 1;

          aBukrsData.push(o);
        }else{
          aBukrsData[idx][panf.Status] = aBukrsData[idx][panf.Status] + 1;
        }
      }

    
    return aBukrsData;
  },
  C.prototype.calculateByDepartment = function(aData){

    var s = {
      Department : 0,
      DepartmentText : "",
      Count : 0
    };

    var aDepartment = [];

    for (let index = 0; index < aData.length; index++) {
        const panf = aData[index];

        let idx = aDepartment.findIndex((e) => e.Department === panf.Department);
        if (idx === -1) {
          let o = Object.assign({}, s);
          o.Department = panf.Department;
          o.DepartmentText = ( panf.DepartmentText === '' ) ? panf.Department : panf.DepartmentText;
          o.Count = 1

          aDepartment.push(o);
        }else{
            aDepartment[idx].Count = aDepartment[idx].Count + 1;  
        }
      }
    return aDepartment;
  },
  C.prototype.calculateByRequester = function(aData){

    var s = {
      Requester : "",
      RequesterFirstName : "",
      RequesterLastName : "",
      RequesterFullName : "",
      Count : 0
    };

    var aRequester = [];

    for (let index = 0; index < aData.length; index++) {

      const panf = aData[index];
        if (panf.Requester === '00000000'){
          continue;
        }

        let idx = aRequester.findIndex((e) => e.Requester === panf.Requester);
        if (idx === -1) {
          let o = Object.assign({}, s);
          o.Requester = panf.Requester;
          o.RequesterFirstName = ( panf.RequesterFirstName === '' ) ? panf.Requester : panf.RequesterFirstName;
          o.RequesterLastName = ( panf.RequesterLastName === '' ) ? panf.Requester : panf.RequesterLastName;
          o.RequesterFullName = o.RequesterFirstName + " " + o.RequesterLastName;

          o.Count = 1

          aRequester.push(o);
        }else{
            aRequester[idx].Count = aRequester[idx].Count + 1;  
        }
      }
    return aRequester;
  }


  // return the module value, in this example a class
  return C;
});