using UnityEngine;

public class ObstacleSpawnerScript : MonoBehaviour
{
    public GameObject ObstaclePrefab;
    public float spawnRate = 3;
    public float Xpos = 0;
    private float timer = 0;
    public float heightOffset = 5;

    void Start()
    {
        SpawnObstacle();
    }

    void Update()
    {
        if (timer < spawnRate)
        {
            timer += Time.deltaTime;
            return;
        }

        SpawnObstacle();
        timer = 0;
    }

    private void SpawnObstacle()
    {
        float y = transform.position.y + Random.Range(-heightOffset, heightOffset);
        Vector3 position = new Vector3(transform.position.x + Xpos, y, 0);
        Instantiate(ObstaclePrefab, position, transform.rotation);
    }
}
