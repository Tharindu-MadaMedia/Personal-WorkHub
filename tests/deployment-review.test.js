'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),csv=require('../Scripts/csv'),review=require('../Scripts/deployment-review');
test('review uses leaf capabilities, preserves source values, and escapes embedded data',()=>{
  const base={Solution:'S',Application:'A'},rows=[{...base,FeatureID:'M',Level:'1'},{...base,FeatureID:'P',ParentFeatureID:'M',Level:'2'},{...base,FeatureID:'F',ParentFeatureID:'P',Level:'3',BusinessDescription:'</script> capability',DeploymentStatus:'DEV'}];
  const html=review.render(rows,[{Solution:'S',ProjectID:'A',DisplayName:'Friendly',Enabled:'true',RepositoryPath:'repo'}]);
  const data=JSON.parse(html.split('<script id="review-data" type="application/json">')[1].split('</script>')[0]);
  assert.equal(data.length,1);assert.equal(data[0].FeatureID,'F');assert.equal(data[0].Name,'Friendly');assert.equal(data[0].BusinessDescription,'</script> capability');assert.equal(data[0].DeploymentStatus,'DEV');
});
test('review includes available consolidated capabilities',()=>{
  const html=review.render(csv.read('Data/BusinessFunctions.csv'),csv.read('Data/Projects.csv'));
  const data=JSON.parse(html.split('<script id="review-data" type="application/json">')[1].split('</script>')[0]);
  assert.ok(data.length>0);
});
